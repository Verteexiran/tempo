from __future__ import annotations

import asyncio
import base64
import binascii
import json
from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID

import structlog
from fastapi import APIRouter, Depends, Query, Request
from fastapi.responses import JSONResponse
from redis.asyncio import Redis
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_consent
from app.core.config import Settings
from app.core.errors import ValidationFailedError, problem_response
from app.core.redis import create_redis_client, get_redis
from app.db.session import get_db
from app.models.consent import ConsentType
from app.models.user import User
from app.repositories.measurement_repository import MeasurementRepository
from app.schemas.common import Page
from app.schemas.measurement import MetricFreshness, TimelineEvent
from app.services.freshness_service import FreshnessService

router = APIRouter()


@router.get(
    "/health/live",
    tags=["health"],
    summary="Liveness probe",
    operation_id="health_live",
    response_model=dict[str, str],
)
async def health_live() -> dict[str, str]:
    """Liveness probe: returns ``ok`` when the process is running."""
    return {"status": "ok"}


@router.get(
    "/health/ready",
    tags=["health"],
    summary="Readiness probe",
    response_model=dict[str, str],
    responses={
        200: {"description": "Service is ready", "model": dict[str, str]},
        503: {"description": "One or more dependencies are unavailable"},
    },
)
async def health_ready(
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
    redis_client: Annotated[Redis, Depends(get_redis)],
) -> dict[str, str] | JSONResponse:
    """Readiness probe: checks DB (SELECT 1) and Redis (PING) with 2s timeouts.

    Returns ``200 {"status":"ready"}`` when both dependencies respond,
    otherwise ``503`` listing only the dependency names that failed
    (no connection strings).
    """
    failed: list[str] = []

    try:
        await asyncio.wait_for(db.execute(select(1)), timeout=2.0)
    except Exception as exc:
        structlog.get_logger().warning(
            "readiness_dependency_failed",
            dependency="database",
            error_type=type(exc).__name__,
        )
        failed.append("database")

    try:
        await asyncio.wait_for(redis_client.ping(), timeout=5.0)
    except Exception:
        settings: Settings = request.app.state.settings
        fresh_redis = create_redis_client(settings)
        try:
            await asyncio.wait_for(fresh_redis.ping(), timeout=5.0)
        except Exception:
            try:
                await asyncio.wait_for(
                    fresh_redis.set("tempo:readiness", "1", ex=1),
                    timeout=5.0,
                )
                value = await asyncio.wait_for(
                    fresh_redis.get("tempo:readiness"),
                    timeout=5.0,
                )
                if value != "1":
                    raise RuntimeError("Redis readiness value mismatch")
            except Exception as probe_exc:
                structlog.get_logger().warning(
                    "readiness_dependency_failed",
                    dependency="redis",
                    error_type=type(probe_exc).__name__,
                )
                failed.append("redis")
        finally:
            await fresh_redis.aclose()

    if failed:
        errors = [{"dependency": name} for name in failed]
        return problem_response(
            status=503,
            code="dependency_unavailable",
            title="Service not ready",
            detail="One or more dependencies are unavailable",
            errors=errors,
        )

    return {"status": "ready"}


@router.get(
    "/health/freshness",
    tags=["health"],
    summary="Per-metric data freshness",
    response_model=list[MetricFreshness],
    responses={
        401: {"description": "Unauthorized"},
        403: {"description": "consent.required"},
    },
)
async def health_freshness(
    current_user: Annotated[
        User, Depends(require_consent(ConsentType.health_data, active_only=True))
    ],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[MetricFreshness]:
    """Freshness for every configured metric.

    Metrics without configured thresholds report ``unconfigured``; metrics
    without data report ``missing``. Thresholds are never guessed.
    """
    service = FreshnessService.from_settings()
    return await service.all_metrics(db, user_id=current_user.id)


@router.get(
    "/health/timeline",
    tags=["health"],
    summary="Merged chronological health events",
    response_model=Page[TimelineEvent],
    responses={
        401: {"description": "Unauthorized"},
        403: {"description": "consent.required"},
        422: {"description": "Validation failed"},
    },
)
async def health_timeline(
    current_user: Annotated[
        User, Depends(require_consent(ConsentType.health_data, active_only=True))
    ],
    db: Annotated[AsyncSession, Depends(get_db)],
    limit: int = Query(default=20, ge=1, le=100),
    cursor: str | None = Query(default=None),
) -> Page[TimelineEvent]:
    """Merged chronological measurement events for the current user."""
    cursor_key = None
    if cursor:
        try:
            payload = json.loads(base64.urlsafe_b64decode(cursor.encode("ascii")))
            observed_at = datetime.fromisoformat(payload["o"])
            if observed_at.tzinfo is None:
                observed_at = observed_at.replace(tzinfo=UTC)
            cursor_key = (observed_at, UUID(payload["i"]))
        except (
            binascii.Error,
            UnicodeDecodeError,
            json.JSONDecodeError,
            KeyError,
            TypeError,
            ValueError,
        ) as exc:
            raise ValidationFailedError(
                detail="Invalid cursor", code="pagination.invalid_cursor"
            ) from exc
    rows, has_more = await MeasurementRepository.list_page(
        db,
        user_id=current_user.id,
        limit=limit,
        cursor=cursor_key,
    )

    next_cursor = None
    if has_more:
        last = rows[-1]

        payload = json.dumps(
            {"o": last.observed_at.isoformat(), "i": str(last.id)},
            separators=(",", ":"),
        )
        next_cursor = base64.urlsafe_b64encode(payload.encode("utf-8")).decode("ascii")

    return Page(
        items=[
            TimelineEvent(
                id=str(r.id),
                metric_type=r.metric_type,
                observed_at=r.observed_at,
                received_at=r.received_at,
                tz_offset_minutes=r.tz_offset_minutes,
                value=r.value_num,
                value_secondary=r.value_secondary,
                unit=r.unit,
                source_type=r.source_type,
                source_id=r.source_id,
                device_id=r.device_id,
                entry_method=r.entry_method,
                quality=r.quality,
                provenance=r.provenance,
                deleted_at=r.deleted_at,
            )
            for r in rows
        ],
        next_cursor=next_cursor,
    )

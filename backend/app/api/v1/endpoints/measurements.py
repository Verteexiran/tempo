"""Measurement API endpoints."""

from __future__ import annotations

import base64
import binascii
import json
from datetime import UTC, datetime
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, Header, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_consent
from app.core.errors import NotFoundError, ValidationFailedError
from app.db.session import get_db
from app.domain.health.enums import MetricType, SourceType
from app.models.consent import ConsentType
from app.models.measurement import Measurement
from app.models.user import User
from app.repositories.measurement_repository import MeasurementRepository
from app.schemas.common import Page
from app.schemas.measurement import (
    BatchItemResult,
    MeasurementBatchRequest,
    MeasurementBatchResponse,
    MeasurementCorrect,
    MeasurementCreate,
    MeasurementResponse,
)
from app.services.measurement_service import MeasurementService

router = APIRouter(prefix="/measurements", tags=["measurements"])


def _measurement_to_response(measurement: Measurement) -> MeasurementResponse:
    return MeasurementResponse(
        id=str(measurement.id),
        user_id=str(measurement.user_id),
        metric_type=measurement.metric_type,
        value=measurement.value_num,
        value_secondary=measurement.value_secondary,
        unit=measurement.unit,
        observed_at=measurement.observed_at,
        received_at=measurement.received_at,
        tz_offset_minutes=measurement.tz_offset_minutes,
        source_type=measurement.source_type,
        source_id=measurement.source_id,
        device_id=measurement.device_id,
        entry_method=measurement.entry_method,
        quality=measurement.quality,
        provenance=measurement.provenance,
        schema_version=measurement.schema_version,
        dedupe_key=measurement.dedupe_key,
        corrects_id=str(measurement.corrects_id) if measurement.corrects_id else None,
        is_preferred=measurement.is_preferred,
        deleted_at=measurement.deleted_at,
        created_at=measurement.created_at,
    )


def _encode_cursor(observed_at: datetime, measurement_id: UUID) -> str:
    payload = json.dumps(
        {"o": observed_at.isoformat(), "i": str(measurement_id)}, separators=(",", ":")
    )
    return base64.urlsafe_b64encode(payload.encode("utf-8")).decode("ascii")


def _decode_cursor(cursor: str) -> tuple[datetime, UUID]:
    try:
        payload = json.loads(base64.urlsafe_b64decode(cursor.encode("ascii")))
        observed_at = datetime.fromisoformat(payload["o"])
        if observed_at.tzinfo is None:
            observed_at = observed_at.replace(tzinfo=UTC)
        return observed_at, UUID(payload["i"])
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


def _as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def _overall_batch_status(
    results: list[BatchItemResult],
) -> Literal["succeeded", "partial", "failed"]:
    rejected = sum(result.status == "rejected" for result in results)
    if rejected == len(results):
        return "failed"
    if rejected:
        return "partial"
    return "succeeded"


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=MeasurementResponse,
    summary="Create a manual measurement",
    responses={
        400: {"description": "Invalid Idempotency-Key"},
        401: {"description": "Unauthorized"},
        403: {"description": "consent.required"},
        409: {"description": "Idempotency conflict"},
        422: {"description": "Validation failed"},
    },
)
async def create_measurement(
    payload: MeasurementCreate,
    current_user: Annotated[
        User, Depends(require_consent(ConsentType.health_data, active_only=True))
    ],
    db: Annotated[AsyncSession, Depends(get_db)],
    _idempotency_key: Annotated[str, Header(alias="Idempotency-Key", min_length=8, max_length=64)],
) -> MeasurementResponse:
    measurement = await MeasurementService().create_one(
        db,
        user_id=current_user.id,
        metric_type=payload.metric_type,
        value_num=payload.value,
        value_secondary=payload.value_secondary,
        unit=payload.unit,
        observed_at=payload.observed_at,
        source_type=SourceType.manual.value,
        source_id=payload.source_id,
        entry_method="manual",
        quality=payload.quality,
        provenance=payload.provenance,
        schema_version=payload.schema_version,
        tz_offset_minutes=payload.tz_offset_minutes,
    )
    return _measurement_to_response(measurement)


@router.post(
    "/batch",
    response_model=MeasurementBatchResponse,
    summary="Ingest a batch of measurements (device/platform sync)",
    responses={
        401: {"description": "Unauthorized"},
        403: {"description": "consent.required"},
        422: {"description": "Validation failed (e.g. more than 500 items)"},
    },
)
async def create_measurements_batch(
    payload: MeasurementBatchRequest,
    current_user: Annotated[
        User, Depends(require_consent(ConsentType.health_data, active_only=True))
    ],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> MeasurementBatchResponse:
    items = await MeasurementService().create_batch(
        db,
        user_id=current_user.id,
        measurements_data=payload.items,
    )
    results = [
        BatchItemResult(id=item["id"], status=item["status"], reason=item["reason"])
        for item in items
    ]
    return MeasurementBatchResponse(
        items=results,
        overall_status=_overall_batch_status(results),
    )


@router.get(
    "",
    response_model=Page[MeasurementResponse],
    summary="List measurements with cursor pagination",
    responses={
        401: {"description": "Unauthorized"},
        403: {"description": "consent.required"},
        422: {"description": "Validation failed"},
    },
)
async def list_measurements(
    current_user: Annotated[
        User, Depends(require_consent(ConsentType.health_data, active_only=True))
    ],
    db: Annotated[AsyncSession, Depends(get_db)],
    metric: Annotated[str | None, Query()] = None,
    from_: Annotated[datetime | None, Query(alias="from")] = None,
    to: Annotated[datetime | None, Query()] = None,
    source_type: Annotated[str | None, Query()] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    cursor: Annotated[str | None, Query()] = None,
) -> Page[MeasurementResponse]:
    if metric is not None and metric not in {item.value for item in MetricType}:
        raise ValidationFailedError(detail="Unknown metric", code="measurement.invalid_metric")
    if source_type is not None and source_type not in {item.value for item in SourceType}:
        raise ValidationFailedError(detail="Unknown source type", code="measurement.invalid_source")

    start = _as_utc(from_) if from_ else None
    end = _as_utc(to) if to else None
    if start is not None and end is not None and start > end:
        raise ValidationFailedError(detail="from must not be later than to")
    rows, has_more = await MeasurementRepository.list_page(
        db,
        user_id=current_user.id,
        limit=limit,
        metric_type=metric,
        source_type=source_type,
        from_at=start,
        to_at=end,
        cursor=_decode_cursor(cursor) if cursor else None,
    )
    next_cursor = _encode_cursor(rows[-1].observed_at, rows[-1].id) if has_more else None
    return Page(
        items=[_measurement_to_response(row) for row in rows],
        next_cursor=next_cursor,
    )


@router.get(
    "/{measurement_id}",
    response_model=MeasurementResponse,
    summary="Get a single measurement",
    responses={
        401: {"description": "Unauthorized"},
        403: {"description": "consent.required"},
        404: {"description": "Not found (or owned by another user)"},
    },
)
async def get_measurement(
    measurement_id: UUID,
    current_user: Annotated[
        User, Depends(require_consent(ConsentType.health_data, active_only=True))
    ],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> MeasurementResponse:
    measurement = await MeasurementRepository.get_owned(db, measurement_id, current_user.id)
    if measurement is None:
        raise NotFoundError("measurement")
    return _measurement_to_response(measurement)


@router.post(
    "/{measurement_id}/correct",
    response_model=MeasurementResponse,
    summary="Correct a measurement (creates a new linked record)",
    responses={
        401: {"description": "Unauthorized"},
        403: {"description": "consent.required"},
        404: {"description": "Not found (or owned by another user)"},
        422: {"description": "Validation failed"},
    },
)
async def correct_measurement(
    measurement_id: UUID,
    payload: MeasurementCorrect,
    current_user: Annotated[
        User, Depends(require_consent(ConsentType.health_data, active_only=True))
    ],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> MeasurementResponse:
    original = await MeasurementRepository.get_owned(db, measurement_id, current_user.id)
    if original is None:
        raise NotFoundError("measurement")
    correction = await MeasurementService().correct(
        db,
        user_id=current_user.id,
        original_measurement=original,
        new_value=payload.value,
        new_value_secondary=payload.value_secondary,
        new_unit=payload.unit,
        new_source_type=payload.source_type,
        new_source_id=payload.source_id,
        new_entry_method=payload.entry_method,
        new_provenance=payload.provenance,
    )
    return _measurement_to_response(correction)


@router.delete(
    "/{measurement_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Soft-delete a measurement and audit the action",
    responses={
        401: {"description": "Unauthorized"},
        403: {"description": "consent.required"},
        404: {"description": "Not found (or owned by another user)"},
    },
)
async def delete_measurement(
    measurement_id: UUID,
    current_user: Annotated[
        User, Depends(require_consent(ConsentType.health_data, active_only=True))
    ],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    measurement = await MeasurementRepository.get_owned(db, measurement_id, current_user.id)
    if measurement is None:
        raise NotFoundError("measurement")
    await MeasurementService().soft_delete(db, measurement=measurement, user_id=current_user.id)

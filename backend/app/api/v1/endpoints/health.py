from __future__ import annotations

import asyncio
from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from redis.asyncio import Redis
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import problem_response
from app.core.redis import get_redis
from app.db.session import get_db

router = APIRouter()


@router.get(
    "/health/live",
    include_in_schema=False,
    summary="Liveness probe",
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
    except Exception:
        failed.append("db")

    try:
        await asyncio.wait_for(redis_client.ping(), timeout=2.0)
    except Exception:
        failed.append("redis")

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

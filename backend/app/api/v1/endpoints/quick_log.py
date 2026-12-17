from __future__ import annotations

import uuid
from typing import Annotated, cast

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_active_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.quick_log import QuickLogCreate, QuickLogResponse
from app.services.quick_log import QuickLogService

router = APIRouter(prefix="/quick-logs", tags=["quick_logs"])


@router.post(
    "",
    response_model=QuickLogResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a quick health log entry",
    responses={
        400: {"description": "Invalid input (e.g. bad dedupe key format)"},
        401: {"description": "Unauthorized"},
        403: {"description": "Consent required"},
    },
)
async def create_quick_log(
    payload: QuickLogCreate,
    current_user: Annotated[User, Depends(require_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> QuickLogResponse:
    """Create a new quick health log entry.

    Type: symptom|measurement|note
    Value text is free-form; not parsed into measurements.
    Idempotent via dedupe_key.
    """
    service = QuickLogService()
    return await service.create(payload, current_user)


@router.get(
    "",
    response_model=list[QuickLogResponse],
    summary="List quick health log entries",
    responses={401: {"description": "Unauthorized"}, 403: {"description": "Consent required"}},
)
async def list_quick_logs(
    current_user: Annotated[User, Depends(require_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    log_type: str | None = Query(
        default=None, description="Filter by type (symptom/measurement/note)"
    ),
    cursor: str | None = Query(default=None, description="Cursor for pagination"),
    limit: int = Query(default=50, ge=1, le=100),
) -> list[QuickLogResponse]:
    """List quick health log entries for the current user."""
    service = QuickLogService()
    cursor_uuid = uuid.UUID(cursor) if cursor else None
    result = await service.list_for_user(
        current_user.id,
        log_type=log_type,
        cursor=cursor_uuid,
        limit=limit,
    )
    return cast(list[QuickLogResponse], result["items"])

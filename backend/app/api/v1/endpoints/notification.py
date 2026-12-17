from __future__ import annotations

import uuid
from typing import Annotated, cast

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_active_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.notification import NotificationListItem, NotificationResponse
from app.services.notification import NotificationService

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get(
    "",
    response_model=list[NotificationListItem],
    summary="List notifications with category and unread filters",
    responses={401: {"description": "Unauthorized"}, 403: {"description": "Consent required"}},
)
async def list_notifications(
    current_user: Annotated[User, Depends(require_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    category: str | None = Query(default=None, description="Filter by category"),
    is_read: bool | None = Query(default=None, description="Filter by read state"),
    cursor: str | None = Query(default=None, description="Cursor for pagination"),
    limit: int = Query(default=50, ge=1, le=100),
) -> list[NotificationListItem]:
    """List notifications for the current user with filtering."""
    service = NotificationService()
    cursor_uuid = uuid.UUID(cursor) if cursor else None
    result = await service.list_for_user(
        current_user.id,
        category=category,
        is_read=is_read,
        cursor=cursor_uuid,
        limit=limit,
    )
    return cast(list[NotificationListItem], result["items"])


@router.get(
    "/{notification_id}",
    response_model=NotificationResponse,
    summary="Get a notification by ID",
    responses={
        401: {"description": "Unauthorized"},
        403: {"description": "Consent required or not owned"},
        404: {"description": "Notification not found"},
    },
)
async def get_notification(
    notification_id: str,
    current_user: Annotated[User, Depends(require_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> NotificationResponse:
    """Get a notification by its ID."""
    try:
        nid = uuid.UUID(notification_id)
    except ValueError:
        from fastapi import HTTPException

        raise HTTPException(status_code=400, detail="Invalid notification ID") from None

    service = NotificationService()
    return await service.get_by_id(nid, current_user.id)


@router.post(
    "/{notification_id}/open",
    response_model=NotificationResponse,
    summary="Mark a notification as opened",
    responses={
        401: {"description": "Unauthorized"},
        403: {"description": "Consent required or not owned"},
        404: {"description": "Notification not found"},
    },
)
async def mark_notification_opened(
    notification_id: str,
    current_user: Annotated[User, Depends(require_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> NotificationResponse:
    """Mark a notification as opened (sets opened_at and is_read)."""
    try:
        nid = uuid.UUID(notification_id)
    except ValueError:
        from fastapi import HTTPException

        raise HTTPException(status_code=400, detail="Invalid notification ID") from None

    service = NotificationService()
    return await service.mark_opened(nid, current_user.id)


@router.post(
    "/{notification_id}/acknowledge",
    response_model=NotificationResponse,
    summary="Acknowledge a notification (idempotent)",
    responses={
        401: {"description": "Unauthorized"},
        403: {"description": "Consent required or not owned"},
        404: {"description": "Notification not found"},
    },
)
async def acknowledge_notification(
    notification_id: str,
    current_user: Annotated[User, Depends(require_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> NotificationResponse:
    """Acknowledge a notification (idempotent - sets acknowledged_at)."""
    try:
        nid = uuid.UUID(notification_id)
    except ValueError:
        from fastapi import HTTPException

        raise HTTPException(status_code=400, detail="Invalid notification ID") from None

    service = NotificationService()
    return await service.acknowledge(nid, current_user.id)

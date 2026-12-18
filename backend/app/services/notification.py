from __future__ import annotations

import uuid
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from sqlalchemy.ext.asyncio import AsyncSession
from structlog import get_logger

from app.core.clock import utc_now
from app.core.errors import NotFoundError
from app.db.session import async_session_factory
from app.repositories.notification import NotificationRepository
from app.schemas.notification import NotificationListItem, NotificationResponse

logger = get_logger(__name__)


class NotificationService:
    def __init__(self, session: AsyncSession | None = None) -> None:
        self._session = session

    @asynccontextmanager
    async def _session_ctx(self) -> AsyncIterator[AsyncSession]:
        if self._session is not None:
            yield self._session
        else:
            async with async_session_factory() as session:
                yield session

    async def list_for_user(
        self,
        user_id: uuid.UUID,
        category: str | None = None,
        is_read: bool | None = None,
        cursor: uuid.UUID | None = None,
        limit: int = 50,
    ) -> dict[str, object]:
        async with self._session_ctx() as session:
            repo = NotificationRepository(session)
            notifications, has_more = await repo.list_by_user(
                user_id,
                category=category,
                is_read=is_read,
                cursor=cursor,
                limit=limit,
            )
            items = [
                NotificationListItem(
                    id=str(n.id),
                    notification_id=n.notification_id,
                    category=n.category,
                    type=n.type,
                    title=n.title,
                    preview=n.preview,
                    is_read=n.is_read,
                    opened_at=(n.opened_at.isoformat() if n.opened_at else None),
                    acknowledged_at=(n.acknowledged_at.isoformat() if n.acknowledged_at else None),
                )
                for n in notifications
            ]
            next_cursor = None
            if has_more and notifications:
                next_cursor = str(notifications[0].id)
            unread_count = sum(1 for n in notifications if not n.is_read)
            return {"items": items, "next_cursor": next_cursor, "unread_count": unread_count}

    async def get_by_id(
        self, notification_id: uuid.UUID, user_id: uuid.UUID
    ) -> NotificationResponse:
        async with self._session_ctx() as session:
            repo = NotificationRepository(session)
            notification = await repo.get_by_id(notification_id)
            if notification is None or notification.user_id != user_id:
                raise NotFoundError("notification")
            notification.is_read = True
            notification.opened_at = utc_now()
            await session.flush()
            return NotificationResponse(
                id=str(notification.id),
                user_id=str(notification.user_id),
                category=notification.category,
                type=notification.type,
                title=notification.title,
                preview=notification.preview,
                notification_id=notification.notification_id,
                is_read=notification.is_read,
                opened_at=notification.opened_at.isoformat() if notification.opened_at else None,
                acknowledged_at=(
                    notification.acknowledged_at.isoformat()
                    if notification.acknowledged_at
                    else None
                ),
                resolved_at=(
                    notification.resolved_at.isoformat() if notification.resolved_at else None
                ),
                source_id=notification.source_id,
                created_at=notification.created_at.isoformat(),
                received_at=notification.received_at.isoformat(),
            )

    async def mark_opened(
        self, notification_id: uuid.UUID, user_id: uuid.UUID
    ) -> NotificationResponse:
        async with self._session_ctx() as session:
            repo = NotificationRepository(session)
            notification = await repo.mark_opened(notification_id)
            if notification is None or notification.user_id != user_id:
                raise NotFoundError("notification")
            await session.flush()
            return NotificationResponse(
                id=str(notification.id),
                user_id=str(notification.user_id),
                category=notification.category,
                type=notification.type,
                title=notification.title,
                preview=notification.preview,
                notification_id=notification.notification_id,
                is_read=notification.is_read,
                opened_at=notification.opened_at.isoformat() if notification.opened_at else None,
                acknowledged_at=(
                    notification.acknowledged_at.isoformat()
                    if notification.acknowledged_at
                    else None
                ),
                resolved_at=(
                    notification.resolved_at.isoformat() if notification.resolved_at else None
                ),
                source_id=notification.source_id,
                created_at=notification.created_at.isoformat(),
                received_at=notification.received_at.isoformat(),
            )

    async def acknowledge(
        self, notification_id: uuid.UUID, user_id: uuid.UUID
    ) -> NotificationResponse:
        async with self._session_ctx() as session:
            repo = NotificationRepository(session)
            notification = await repo.acknowledge(notification_id)
            if notification is None or notification.user_id != user_id:
                raise NotFoundError("notification")
            await session.flush()
            return NotificationResponse(
                id=str(notification.id),
                user_id=str(notification.user_id),
                category=notification.category,
                type=notification.type,
                title=notification.title,
                preview=notification.preview,
                notification_id=notification.notification_id,
                is_read=notification.is_read,
                opened_at=(notification.opened_at.isoformat() if notification.opened_at else None),
                acknowledged_at=(
                    notification.acknowledged_at.isoformat()
                    if notification.acknowledged_at
                    else None
                ),
                resolved_at=(
                    notification.resolved_at.isoformat() if notification.resolved_at else None
                ),
                source_id=notification.source_id,
                created_at=notification.created_at.isoformat(),
                received_at=notification.received_at.isoformat(),
            )

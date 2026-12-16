from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.notification import Notification


class NotificationRepository:
    """Repository for notification CRUD with cursor-based filters."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def create(self, notification: Notification) -> Notification:
        """Create a new notification."""
        self._session.add(notification)
        await self._session.flush()
        return notification

    async def get_by_id(self, notification_id: uuid.UUID) -> Notification | None:
        """Get a notification by ID."""
        result = await self._session.execute(
            select(Notification).where(Notification.id == notification_id)
        )
        return result.scalar_one_or_none()

    async def list_by_user(
        self,
        user_id: uuid.UUID,
        *,
        category: str | None = None,
        is_read: bool | None = None,
        cursor: uuid.UUID | None = None,
        limit: int = 50,
    ) -> tuple[list[Notification], bool]:
        """List notifications for a user with category and unread filters.

        Returns (notifications, has_more) tuple for cursor pagination.
        """
        query = select(Notification).where(Notification.user_id == user_id)

        if category is not None:
            query = query.where(Notification.category == category)

        if is_read is not None:
            query = query.where(Notification.is_read == is_read)

        if cursor is not None:
            query = query.where(Notification.id < cursor)

        query = query.order_by(Notification.id.desc()).limit(limit + 1)

        result = await self._session.execute(query)
        notifications = list(result.scalars().all())

        has_more = len(notifications) > limit
        if has_more:
            notifications = notifications[:limit]

        return notifications, has_more

    async def mark_opened(self, notification_id: uuid.UUID) -> Notification | None:
        """Mark a notification as opened (set opened_at)."""
        notification = await self.get_by_id(notification_id)
        if notification is None:
            return None
        from app.core.clock import utc_now

        notification.opened_at = utc_now()
        notification.is_read = True
        await self._session.flush()
        return notification

    async def acknowledge(self, notification_id: uuid.UUID) -> Notification | None:
        """Acknowledge a notification (set acknowledged_at). Idempotent.

        If already acknowledged, this is a no-op and returns the existing state.
        """
        notification = await self.get_by_id(notification_id)
        if notification is None:
            return None
        if notification.acknowledged_at is not None:
            # Already acknowledged - idempotent, return current state
            return notification
        from app.core.clock import utc_now

        notification.acknowledged_at = utc_now()
        await self._session.flush()
        return notification

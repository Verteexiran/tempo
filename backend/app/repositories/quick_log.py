from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.quick_log import QuickLogEntry


class QuickLogRepository:
    """Repository for quick log create/list operations."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def create(self, quick_log: QuickLogEntry) -> QuickLogEntry:
        """Create a new quick log entry. Idempotent via dedupe_key."""
        # Check if a dedupe_key already exists (idempotency)
        result = await self._session.execute(
            select(QuickLogEntry).where(QuickLogEntry.dedupe_key == quick_log.dedupe_key)
        )
        existing = result.scalar_one_or_none()
        if existing is not None:
            return existing
        self._session.add(quick_log)
        await self._session.flush()
        return quick_log

    async def list_by_user(
        self,
        user_id: uuid.UUID,
        *,
        log_type: str | None = None,
        cursor: uuid.UUID | None = None,
        limit: int = 50,
    ) -> tuple[list[QuickLogEntry], bool]:
        """List quick log entries for a user with optional type filter.

        Returns (entries, has_more) tuple for cursor pagination.
        """
        query = select(QuickLogEntry).where(QuickLogEntry.user_id == user_id)

        if log_type is not None:
            query = query.where(QuickLogEntry.type == log_type)

        if cursor is not None:
            query = query.where(QuickLogEntry.id < cursor)

        query = query.order_by(QuickLogEntry.id.desc()).limit(limit + 1)

        result = await self._session.execute(query)
        entries = list(result.scalars().all())

        has_more = len(entries) > limit
        if has_more:
            entries = entries[:limit]

        return entries, has_more

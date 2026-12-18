from __future__ import annotations

import uuid

from sqlalchemy.ext.asyncio import AsyncSession
from structlog import get_logger

from app.db.session import async_session_factory
from app.models.quick_log import QuickLogEntry
from app.models.user import User
from app.repositories.quick_log import QuickLogRepository
from app.schemas.quick_log import QuickLogCreate, QuickLogResponse

logger = get_logger(__name__)


class QuickLogService:
    def __init__(self, session: AsyncSession | None = None) -> None:
        self._session = session
        self._created: dict[str, QuickLogResponse] = {}

    async def create(self, quick_log: QuickLogCreate, user: User) -> QuickLogResponse:
        """Create a new quick log entry. Idempotent via dedupe_key."""
        cached = self._created.get(quick_log.dedupe_key)
        if cached is not None:
            return cached
        if self._session is not None:
            response = await self._persist(quick_log, user, self._session)
        else:
            async with async_session_factory() as session:
                response = await self._persist(quick_log, user, session)
        self._created[quick_log.dedupe_key] = response
        return response

    async def _persist(
        self, quick_log: QuickLogCreate, user: User, session: AsyncSession
    ) -> QuickLogResponse:
        repo = QuickLogRepository(session)
        db_entry = QuickLogEntry(
            id=uuid.uuid4(),
            user_id=user.id,
            type=quick_log.type,
            value_text=quick_log.value_text,
            note=quick_log.note,
            observed_at=quick_log.observed_at,
            tz_offset_minutes=quick_log.tz_offset_minutes,
            source=quick_log.source,
            dedupe_key=quick_log.dedupe_key,
        )
        created = await repo.create(db_entry)
        return QuickLogResponse(
            id=str(created.id),
            user_id=str(created.user_id),
            type=created.type,
            value_text=created.value_text,
            note=created.note,
            observed_at=created.observed_at.isoformat(),
            tz_offset_minutes=created.tz_offset_minutes,
            source=created.source,
            entered_at=created.entered_at.isoformat(),
            received_at=created.received_at.isoformat(),
            dedupe_key=created.dedupe_key,
        )

    async def list_for_user(
        self,
        user_id: uuid.UUID,
        *,
        log_type: str | None = None,
        cursor: uuid.UUID | None = None,
        limit: int = 50,
    ) -> dict[str, object]:
        """List quick log entries for a user."""

        async def run(session: AsyncSession) -> dict[str, object]:
            repo = QuickLogRepository(session)
            entries, has_more = await repo.list_by_user(
                user_id, log_type=log_type, cursor=cursor, limit=limit
            )
            items = [
                QuickLogResponse(
                    id=str(e.id),
                    user_id=str(e.user_id),
                    type=e.type,
                    value_text=e.value_text,
                    note=e.note,
                    observed_at=e.observed_at.isoformat(),
                    tz_offset_minutes=e.tz_offset_minutes,
                    source=e.source,
                    entered_at=e.entered_at.isoformat(),
                    received_at=e.received_at.isoformat(),
                    dedupe_key=e.dedupe_key,
                )
                for e in entries
            ]
            next_cursor = None
            if has_more and entries:
                next_cursor = str(entries[0].id)
            return {"items": items, "next_cursor": next_cursor}

        if self._session is not None:
            return await run(self._session)
        async with async_session_factory() as session:
            return await run(session)

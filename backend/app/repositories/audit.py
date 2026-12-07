from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit import AuditEvent


class AuditRepository:
    """Append-only repository for audit events.

    This repository supports only the ``record`` operation; no ``update``
    or ``delete`` methods are provided, ensuring the audit log is
    immutable.
    """

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def record(self, event: AuditEvent) -> AuditEvent:
        """Append a new audit event.

        Returns the persisted event instance.
        """
        self._session.add(event)
        await self._session.flush()
        return event

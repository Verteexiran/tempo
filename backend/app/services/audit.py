from __future__ import annotations

import re
import uuid

from app.core.clock import utc_now
from app.models.audit import AuditEvent, AuditOutcome
from app.repositories.audit import AuditRepository

ALLOWED_AUDIT_METADATA_KEYS = frozenset({"request_id", "action", "entity_type"})
_IDENTIFIER = re.compile(r"[a-z][a-z0-9_.-]{0,127}\Z")


class AuditService:
    """Validate and record append-only audit events."""

    def __init__(self, repository: AuditRepository) -> None:
        self._repository = repository

    async def record(
        self,
        *,
        action: str,
        entity_type: str,
        entity_id: uuid.UUID | None,
        actor_user_id: uuid.UUID | None,
        outcome: AuditOutcome,
        request_id: str,
        metadata: dict[str, object],
        ip_hash: str | None = None,
        user_agent_hash: str | None = None,
    ) -> AuditEvent:
        unknown = set(metadata) - ALLOWED_AUDIT_METADATA_KEYS
        if unknown:
            raise ValueError(f"Unknown audit metadata keys: {sorted(unknown)}")
        if _IDENTIFIER.fullmatch(action) is None:
            raise ValueError("action must be a non-PHI machine-readable identifier")
        if _IDENTIFIER.fullmatch(entity_type) is None:
            raise ValueError("entity_type must be a non-PHI machine-readable identifier")
        try:
            uuid.UUID(request_id)
        except ValueError as exc:
            raise ValueError("request_id must be a UUID") from exc

        expected = {
            "request_id": request_id,
            "action": action,
            "entity_type": entity_type,
        }
        for key, value in metadata.items():
            if not isinstance(value, str) or value != expected[key]:
                raise ValueError(f"Audit metadata value for {key} must match its event field")

        event = AuditEvent(
            id=uuid.uuid4(),
            occurred_at=utc_now(),
            actor_user_id=actor_user_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            outcome=outcome,
            ip_hash=ip_hash,
            user_agent_hash=user_agent_hash,
            request_id=request_id,
            event_metadata=dict(metadata),
        )
        return await self._repository.record(event)

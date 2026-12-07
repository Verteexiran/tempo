from __future__ import annotations

import uuid

import pytest

from app.models.audit import AuditEvent, AuditOutcome
from app.repositories.audit import AuditRepository
from app.services.audit import ALLOWED_AUDIT_METADATA_KEYS, AuditService


def test_audit_repository_has_no_mutation_api() -> None:
    assert hasattr(AuditRepository, "update") is False
    assert hasattr(AuditRepository, "delete") is False


def test_audit_metadata_allow_list_rejects_unknown_key() -> None:
    assert {"request_id", "action", "entity_type"} == ALLOWED_AUDIT_METADATA_KEYS


@pytest.mark.asyncio
async def test_audit_event_roundtrip(db_session) -> None:
    service = AuditService(AuditRepository(db_session))
    request_id = str(uuid.uuid4())
    actor_id = uuid.uuid4()
    entity_id = uuid.uuid4()
    metadata = {
        "request_id": request_id,
        "action": "user.read",
        "entity_type": "profile",
    }

    created = await service.record(
        action="user.read",
        entity_type="profile",
        entity_id=entity_id,
        actor_user_id=actor_id,
        outcome=AuditOutcome.success,
        request_id=request_id,
        metadata=metadata,
    )
    await db_session.flush()
    loaded = await db_session.get(AuditEvent, created.id)

    assert loaded is not None
    assert loaded.actor_user_id == actor_id
    assert loaded.entity_id == entity_id
    assert loaded.outcome == AuditOutcome.success
    assert loaded.event_metadata == metadata
    assert loaded.occurred_at.tzinfo is not None


@pytest.mark.asyncio
async def test_audit_service_rejects_unknown_metadata_key(db_session) -> None:
    service = AuditService(AuditRepository(db_session))
    with pytest.raises(ValueError, match="Unknown audit metadata keys"):
        await service.record(
            action="user.read",
            entity_type="profile",
            entity_id=None,
            actor_user_id=None,
            outcome=AuditOutcome.success,
            request_id=str(uuid.uuid4()),
            metadata={"phone": "09123456789"},
        )


@pytest.mark.asyncio
async def test_audit_service_rejects_nonmatching_metadata_values(db_session) -> None:
    service = AuditService(AuditRepository(db_session))
    with pytest.raises(ValueError, match="must match"):
        await service.record(
            action="user.read",
            entity_type="profile",
            entity_id=None,
            actor_user_id=None,
            outcome=AuditOutcome.success,
            request_id=str(uuid.uuid4()),
            metadata={"action": "09123456789"},
        )

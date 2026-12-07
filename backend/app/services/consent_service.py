from __future__ import annotations

import uuid
from collections.abc import Awaitable, Callable
from typing import Any

from sqlalchemy import select

from app.core.clock import utc_now
from app.db.session import async_session_factory
from app.models.consent import (
    ConsentEvent,
    ConsentRecord,
    ConsentType,
)

ConsentSubscriber = Callable[[ConsentEvent], Awaitable[None] | None]


class ConsentEventDispatcher:
    def __init__(self) -> None:
        self._subscribers: dict[str, list[ConsentSubscriber]] = {
            "ai_memory_purge": [],
            "family_share_revoke": [],
            "token_scope_refresh": [],
            "cache_invalidate": [],
        }

    def subscribe(self, event_type: str, callback: ConsentSubscriber) -> None:
        if event_type not in self._subscribers:
            raise ValueError("Unknown consent event type")
        self._subscribers[event_type].append(callback)

    async def dispatch(self, event: ConsentEvent) -> None:
        for callbacks in self._subscribers.values():
            for callback in callbacks:
                result = callback(event)
                if isinstance(result, Awaitable):
                    await result


dispatcher = ConsentEventDispatcher()


async def ai_memory_purge(event: ConsentEvent) -> None:
    del event


async def family_share_revoke(event: ConsentEvent) -> None:
    del event


async def token_scope_refresh(event: ConsentEvent) -> None:
    del event


async def cache_invalidate(event: ConsentEvent) -> None:
    del event


dispatcher.subscribe("ai_memory_purge", ai_memory_purge)
dispatcher.subscribe("family_share_revoke", family_share_revoke)
dispatcher.subscribe("token_scope_refresh", token_scope_refresh)
dispatcher.subscribe("cache_invalidate", cache_invalidate)


class ConsentService:
    @staticmethod
    async def get_state(user_id: uuid.UUID) -> dict[ConsentType, dict[str, Any]]:
        async with async_session_factory() as session:
            result = await session.execute(
                select(ConsentRecord)
                .where(ConsentRecord.user_id == user_id)
                .order_by(ConsentRecord.recorded_at.desc())
            )
            records = list(result.scalars().all())
        state: dict[ConsentType, dict[str, Any]] = {}
        for record in records:
            if record.consent_type not in state:
                state[record.consent_type] = {
                    "decision": record.decision,
                    "document_version": record.document_version,
                    "purpose": record.purpose,
                    "scope": record.scope,
                    "source_screen_id": record.source_screen_id,
                }
        return state

    @staticmethod
    async def record_batch(
        user_id: uuid.UUID,
        decisions: dict[str, dict[str, Any]],
        source_screen_id: str,
    ) -> dict[str, str]:
        results: dict[str, str] = {}
        revocation_events: list[ConsentEvent] = []
        async with async_session_factory() as session, session.begin():
            for raw_type, data in decisions.items():
                try:
                    consent_type = ConsentType(raw_type)
                except ValueError as exc:
                    raise ValueError("Invalid consent type") from exc
                decision = data.get("decision")
                if decision not in ("granted", "revoked"):
                    raise ValueError("Invalid consent decision")
                document_version = int(data.get("document_version", 0))
                result = await session.execute(
                    select(ConsentRecord)
                    .where(
                        ConsentRecord.user_id == user_id,
                        ConsentRecord.consent_type == consent_type,
                    )
                    .order_by(ConsentRecord.recorded_at.desc())
                    .limit(1)
                )
                latest = result.scalar_one_or_none()
                if (
                    latest is not None
                    and latest.document_version == document_version
                    and latest.decision == decision
                ):
                    results[raw_type] = "skipped"
                    continue
                record = ConsentRecord(
                    user_id=user_id,
                    consent_type=consent_type,
                    document_version=document_version,
                    decision=decision,
                    purpose=str(data.get("purpose", "")),
                    scope=data.get("scope", {}),
                    source_screen_id=source_screen_id,
                    recorded_at=utc_now(),
                    ip_hash="",
                )
                session.add(record)
                if decision == "revoked":
                    revocation_events.append(
                        ConsentEvent(
                            consent_type=consent_type,
                            user_id=user_id,
                            previous_decision=latest.decision if latest else "revoked",
                            new_decision="revoked",
                            reason="user_revoke",
                            event_data={"source_screen_id": source_screen_id},
                        )
                    )
                    session.add(revocation_events[-1])
                results[raw_type] = "created"
        for event in revocation_events:
            await dispatcher.dispatch(event)
        return results

    @staticmethod
    async def revoke(user_id: uuid.UUID, consent_type: ConsentType) -> ConsentEvent:
        event: ConsentEvent | None = None
        async with async_session_factory() as session, session.begin():
            result = await session.execute(
                select(ConsentRecord)
                .where(
                    ConsentRecord.user_id == user_id,
                    ConsentRecord.consent_type == consent_type,
                )
                .order_by(ConsentRecord.recorded_at.desc())
                .limit(1)
            )
            latest = result.scalar_one_or_none()
            record = ConsentRecord(
                user_id=user_id,
                consent_type=consent_type,
                document_version=(latest.document_version if latest else 0),
                decision="revoked",
                purpose="",
                scope={},
                source_screen_id="privacy_center",
                recorded_at=utc_now(),
                ip_hash="",
            )
            event = ConsentEvent(
                consent_type=consent_type,
                user_id=user_id,
                previous_decision=latest.decision if latest else "revoked",
                new_decision="revoked",
                reason="user_revoke",
                event_data={},
            )
            session.add(record)
            session.add(event)
        if event is not None:
            await dispatcher.dispatch(event)
        return event

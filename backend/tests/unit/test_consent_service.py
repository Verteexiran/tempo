from __future__ import annotations

import pytest

from app.services.consent_service import ConsentEventDispatcher


@pytest.mark.asyncio
async def test_dispatcher_unknown_and_registered_subscribers(db_session) -> None:
    dispatcher = ConsentEventDispatcher()
    calls: list[str] = []

    async def subscriber(event: object) -> None:
        del event
        calls.append("once")

    dispatcher.subscribe("ai_memory_purge", subscriber)
    dispatcher.subscribe("family_share_revoke", lambda event: calls.append("sync"))
    with pytest.raises(ValueError, match="Unknown consent event type"):
        dispatcher.subscribe("unknown", lambda event: None)
    assert dispatcher._subscribers

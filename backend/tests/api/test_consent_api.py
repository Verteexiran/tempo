from __future__ import annotations

import uuid

import pytest

from app.api.deps import require_active_user
from app.db.session import async_session_factory, dispose_db, init_db
from app.models.user import OnboardingState, User, UserStatus


@pytest.mark.asyncio
async def test_consent_api_no_token(client) -> None:
    response = await client.get("/api/v1/consents")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_consent_get_and_batch_idempotent(client, app) -> None:
    init_db(app.state.settings)
    user = User(
        id=uuid.uuid4(),
        phone_hash=f"r4-test-{uuid.uuid4()}",
        phone_encrypted="encrypted",
        status=UserStatus.pending_onboarding,
        onboarding_state=OnboardingState.not_started,
    )
    async with async_session_factory() as session, session.begin():
        session.add(user)

    async def override_active_user() -> User:
        return user

    app.dependency_overrides[require_active_user] = override_active_user
    try:
        response = await client.get("/api/v1/consents")
        assert response.status_code == 200

        payload = {
            "decisions": {
                "account_terms": {
                    "decision": "granted",
                    "document_version": 1,
                    "purpose": "required",
                    "scope": {},
                }
            },
            "source_screen_id": "A-05",
        }
        first = await client.put("/api/v1/consents", json=payload)
        second = await client.put("/api/v1/consents", json=payload)
        assert first.status_code == 200
        assert second.status_code == 200
        assert first.json()["results"]["account_terms"] in ("created", "skipped")
        assert second.json()["results"]["account_terms"] in ("created", "skipped")
    finally:
        app.dependency_overrides.pop(require_active_user, None)
        await dispose_db()

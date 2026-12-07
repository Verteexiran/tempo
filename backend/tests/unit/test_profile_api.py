from __future__ import annotations

import uuid
from datetime import date
from types import SimpleNamespace

import pytest

from app.api.v1.endpoints.profile import (
    get_profile,
    onboarding_advance,
    onboarding_complete,
    put_baseline,
    put_profile,
)
from app.db.session import async_session_factory, dispose_db, init_db
from app.models.consent import ConsentRecord, ConsentType
from app.models.user import OnboardingState, User, UserStatus
from app.schemas.profile import (
    HealthBaselineUpdate,
    ProfileUpdate,
)
from app.schemas.profile import (
    OnboardingAdvance as OnboardingAdvanceSchema,
)


@pytest.mark.asyncio
async def test_profile_missing_values(app, db_session) -> None:
    init_db(app.state.settings)
    user = User(
        id=uuid.uuid4(),
        phone_hash=f"r5-profile-{uuid.uuid4()}",
        phone_encrypted="encrypted",
        status=UserStatus.pending_onboarding,
        onboarding_state=OnboardingState.not_started,
    )
    async with async_session_factory() as session, session.begin():
        session.add(user)
    try:
        result = await get_profile(user)
        assert result == {"display_name": None, "birth_date": None, "sex": None}
    finally:
        await dispose_db()


@pytest.mark.asyncio
async def test_profile_baseline_and_onboarding_lifecycle(app) -> None:
    init_db(app.state.settings)
    user = User(
        id=uuid.uuid4(),
        phone_hash=f"r5-life-{uuid.uuid4()}",
        phone_encrypted="encrypted",
        status=UserStatus.pending_onboarding,
        onboarding_state=OnboardingState.not_started,
    )
    async with async_session_factory() as session, session.begin():
        session.add(user)
    try:
        profile = await put_profile(
            ProfileUpdate(
                display_name="Tempo User",
                birth_date=date(1990, 1, 1),
                sex="male",
            ),
            user,
        )
        assert profile["display_name"] == "Tempo User"

        request = SimpleNamespace(
            app=SimpleNamespace(state=SimpleNamespace(settings=app.state.settings))
        )
        baseline = await put_baseline(
            request,
            HealthBaselineUpdate(height_cm=180, weight_kg=80),
            user,
        )
        assert baseline["height_cm"] == 180
        assert baseline["weight_kg"] == 80

        advanced = await onboarding_advance(
            OnboardingAdvanceSchema(to_state="consents"),
            user,
        )
        assert advanced["state"] == "consents"

        async with async_session_factory() as session, session.begin():
            session.add(
                ConsentRecord(
                    user_id=user.id,
                    consent_type=ConsentType.account_terms,
                    document_version=1,
                    decision="granted",
                    purpose="required",
                    scope={},
                    source_screen_id="A-05",
                    ip_hash="",
                )
            )
        completed = await onboarding_complete(user)
        assert completed["state"] == "completed"
    finally:
        await dispose_db()

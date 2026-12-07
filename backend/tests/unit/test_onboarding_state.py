from __future__ import annotations

import uuid

import pytest

from app.api.v1.endpoints.profile import onboarding_advance
from app.core.errors import PreconditionFailedError
from app.db.session import dispose_db, init_db
from app.models.user import OnboardingState, User, UserStatus
from app.schemas.profile import OnboardingAdvance as OnboardingAdvanceSchema


def test_illegal_onboarding_transition_values() -> None:
    user = User(
        id=uuid.uuid4(),
        phone_hash="r5-state",
        phone_encrypted="encrypted",
        status=UserStatus.pending_onboarding,
        onboarding_state=OnboardingState.not_started,
    )
    assert user.onboarding_state == OnboardingState.not_started
    assert OnboardingAdvanceSchema(to_state="completed").to_state == "completed"


@pytest.mark.asyncio
async def test_illegal_onboarding_transition_rejected(app) -> None:
    init_db(app.state.settings)
    user = User(
        id=uuid.uuid4(),
        phone_hash="r5-illegal",
        phone_encrypted="encrypted",
        status=UserStatus.pending_onboarding,
        onboarding_state=OnboardingState.not_started,
    )
    try:
        with pytest.raises(PreconditionFailedError):
            await onboarding_advance(
                OnboardingAdvanceSchema(to_state="completed"),
                user,
            )
    finally:
        await dispose_db()

from __future__ import annotations

import uuid
from datetime import UTC, datetime

import pytest

from app.models.measurement import Measurement
from app.models.user import OnboardingState, User, UserStatus
from app.repositories.measurement_repository import MeasurementRepository


@pytest.mark.asyncio
async def test_measurement_repository_get_owned_and_pagination(db_session) -> None:
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        phone_hash=f"r5-measurement-{uuid.uuid4()}",
        phone_encrypted="encrypted",
        status=UserStatus.active,
        onboarding_state=OnboardingState.completed,
    )
    db_session.add(user)
    await db_session.flush()

    now = datetime.now(UTC)
    first = Measurement(
        user_id=user_id,
        metric_type="heart_rate",
        value_num=70,
        unit="bpm",
        observed_at=now,
        received_at=now,
        tz_offset_minutes=210,
        source_type="manual",
        source_id="test",
        entry_method="manual",
        quality="valid",
        provenance={},
        schema_version="v1",
        dedupe_key=f"r5-{uuid.uuid4()}",
    )
    db_session.add(first)
    await db_session.flush()

    owned = await MeasurementRepository.get_owned(db_session, first.id, user_id)
    assert owned is not None
    assert owned.id == first.id

    rows, has_more = await MeasurementRepository.list_page(
        db_session,
        user_id=user_id,
        limit=10,
        metric_type="heart_rate",
    )
    assert len(rows) == 1
    assert has_more is False

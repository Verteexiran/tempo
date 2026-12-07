from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta

import pytest

from app.models.measurement import Measurement
from app.models.user import OnboardingState, User, UserStatus
from app.services.freshness_service import FreshnessService


def test_freshness_unconfigured_and_invalid_thresholds() -> None:
    service = FreshnessService()
    assert service.threshold_for("heart_rate") is None
    with pytest.raises(ValueError):
        FreshnessService({"unknown_metric": 60})
    with pytest.raises(ValueError):
        FreshnessService({"heart_rate": -1})


@pytest.mark.asyncio
async def test_freshness_missing_fresh_stale(db_session) -> None:
    user_id = uuid.uuid4()
    user = User(
        id=user_id,
        phone_hash=f"r5-fresh-{uuid.uuid4()}",
        phone_encrypted="encrypted",
        status=UserStatus.active,
        onboarding_state=OnboardingState.completed,
    )
    db_session.add(user)
    await db_session.flush()
    service = FreshnessService({"heart_rate": 3600})
    missing = await service.freshness_for_metric(
        db_session,
        user_id=user_id,
        metric="heart_rate",
    )
    assert missing.freshness == "missing"

    fresh = Measurement(
        user_id=user_id,
        metric_type="heart_rate",
        value_num=72,
        unit="bpm",
        observed_at=datetime.now(UTC),
        received_at=datetime.now(UTC),
        tz_offset_minutes=210,
        source_type="manual",
        source_id="test",
        entry_method="manual",
        quality="valid",
        provenance={},
        schema_version="v1",
        dedupe_key="r5-fresh",
    )
    db_session.add(fresh)
    await db_session.flush()
    result = await service.freshness_for_metric(
        db_session,
        user_id=user_id,
        metric="heart_rate",
    )
    assert result.freshness == "fresh"

    fresh.observed_at = datetime.now(UTC) - timedelta(hours=3)
    await db_session.flush()
    result = await service.freshness_for_metric(
        db_session,
        user_id=user_id,
        metric="heart_rate",
        now=datetime.now(UTC),
    )
    assert result.freshness == "stale"

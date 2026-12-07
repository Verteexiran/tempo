from __future__ import annotations

from datetime import date, timedelta

import pytest
from pydantic import ValidationError

from app.schemas.profile import HealthBaselineUpdate, ProfileUpdate


def test_profile_validation_rejects_invalid_values() -> None:
    with pytest.raises(ValidationError):
        ProfileUpdate(display_name=" ")
    with pytest.raises(ValidationError):
        ProfileUpdate(birth_date=date.today() + timedelta(days=1))


def test_profile_omitted_values_remain_none() -> None:
    profile = ProfileUpdate()
    assert profile.display_name is None
    assert profile.birth_date is None
    assert profile.sex is None


def test_baseline_rejects_zero_negative_and_invalid_values() -> None:
    for value in (0, -1):
        with pytest.raises(ValidationError):
            HealthBaselineUpdate(height_cm=value)
        with pytest.raises(ValidationError):
            HealthBaselineUpdate(weight_kg=value)


def test_baseline_omitted_values_stay_none() -> None:
    baseline = HealthBaselineUpdate()
    assert baseline.height_cm is None
    assert baseline.weight_kg is None

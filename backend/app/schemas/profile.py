from __future__ import annotations

from datetime import date, datetime, timedelta
from typing import Literal

from pydantic import Field, field_validator

from app.schemas.base import TempoBaseModel


class ProfileUpdate(TempoBaseModel):
    display_name: str | None = Field(default=None, min_length=1, max_length=60)
    birth_date: date | None = None
    sex: Literal["male", "female", "other", "prefer_not_to_say"] | None = None

    @field_validator("display_name")
    @classmethod
    def trim_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        if not value:
            raise ValueError("Display name is required")
        return value

    @field_validator("birth_date")
    @classmethod
    def validate_birth_date(cls, value: date | None) -> date | None:
        if value is None:
            return None
        today = datetime.now().date()
        if value > today or value < today - timedelta(days=120 * 365):
            raise ValueError("Birth date is outside the accepted range")
        return value


class HealthBaselineUpdate(TempoBaseModel):
    height_cm: float | None = Field(default=None, gt=0)
    weight_kg: float | None = Field(default=None, gt=0)
    condition_heart: bool | None = None
    condition_sleep: bool | None = None
    condition_diabetes: bool | None = None
    condition_other: str | None = Field(default=None, max_length=255)


class OnboardingAdvance(TempoBaseModel):
    to_state: Literal[
        "not_started",
        "consents",
        "profile",
        "baseline",
        "permissions",
        "devices",
        "readiness",
        "completed",
    ]

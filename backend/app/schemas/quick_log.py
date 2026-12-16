from __future__ import annotations

from datetime import datetime

from pydantic import Field

from app.schemas.base import TempoBaseModel


class QuickLogCreate(TempoBaseModel):
    """Input for creating a quick log entry."""

    user_id: str
    type: str = Field(..., description="One of: symptom, measurement, note")
    value_text: str | None = Field(
        default=None,
        max_length=255,
        description="Optional value (e.g. BP reading, severity score)",
    )
    note: str | None = Field(
        default=None,
        max_length=1024,
        description="Optional description/note",
    )
    observed_at: datetime
    tz_offset_minutes: int = Field(..., description="Timezone offset in minutes from UTC")
    source: str = Field(
        ...,
        description="One of: user_entered, device, import",
    )
    dedupe_key: str = Field(
        ...,
        min_length=1,
        max_length=64,
        description="Idempotency key to prevent duplicates",
    )


class QuickLogResponse(TempoBaseModel):
    """Output schema for a quick log entry."""

    id: str
    user_id: str
    type: str
    value_text: str | None = None
    note: str | None = None
    observed_at: str
    tz_offset_minutes: int
    source: str
    entered_at: str
    received_at: str
    dedupe_key: str

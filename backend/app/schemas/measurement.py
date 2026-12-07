"""Request/response DTOs for the measurement and freshness API."""

from __future__ import annotations

import math
from datetime import datetime
from typing import Literal

from pydantic import Field, field_validator

from app.schemas.base import TempoBaseModel


class MeasurementCreate(TempoBaseModel):
    """Manual entry of a single measurement."""

    metric_type: str = Field(min_length=1, max_length=64)
    value: float = Field(...)
    value_secondary: float | None = None
    unit: str = Field(min_length=1, max_length=32)
    observed_at: datetime
    source_type: str = Field(default="manual", min_length=1, max_length=32)
    source_id: str | None = Field(default=None, max_length=128)
    device_id: str | None = Field(default=None, max_length=128)
    entry_method: str = Field(default="manual")
    quality: str = Field(default="unknown")
    tz_offset_minutes: int | None = None
    provenance: dict[str, object] | None = None
    schema_version: str = Field(default="v1.0", max_length=32)

    @field_validator("value", "value_secondary", mode="before")
    @classmethod
    def _value_not_boolean(cls, value: object) -> object:
        if isinstance(value, bool):
            raise ValueError("measurement values must be numeric, not boolean")
        return value

    @field_validator("value")
    @classmethod
    def _value_finite(cls, value: float) -> float:
        if not math.isfinite(value):
            raise ValueError("value must be finite")
        return value

    @field_validator("tz_offset_minutes", mode="before")
    @classmethod
    def _offset_not_boolean(cls, value: object) -> object:
        if isinstance(value, bool):
            raise ValueError("timezone offset must be an integer")
        return value


class MeasurementResponse(TempoBaseModel):
    """Full measurement record with provenance fields for the UI."""

    id: str
    user_id: str
    metric_type: str
    value: float
    value_secondary: float | None = None
    unit: str
    observed_at: datetime
    received_at: datetime
    tz_offset_minutes: int
    source_type: str
    source_id: str | None = None
    device_id: str | None = None
    entry_method: str
    quality: str
    provenance: dict[str, object]
    schema_version: str
    dedupe_key: str
    corrects_id: str | None = None
    is_preferred: bool
    deleted_at: datetime | None = None
    created_at: datetime


class BatchItemResult(TempoBaseModel):
    """Per-item result of a batch ingestion."""

    id: str | None = None
    status: Literal["succeeded", "duplicate", "rejected"]
    reason: str | None = None


class MeasurementBatchRequest(TempoBaseModel):
    """Device/platform sync batch, max 500 items."""

    items: list[dict[str, object]] = Field(..., min_length=1, max_length=500)


class MeasurementBatchResponse(TempoBaseModel):
    items: list[BatchItemResult]
    overall_status: Literal["succeeded", "partial", "failed"]


class MeasurementCorrect(TempoBaseModel):
    value: float
    value_secondary: float | None = None
    unit: str | None = None
    source_type: str | None = None
    source_id: str | None = None
    entry_method: str | None = None
    provenance: dict[str, object] | None = None

    @field_validator("value", "value_secondary", mode="before")
    @classmethod
    def _value_not_boolean(cls, value: object) -> object:
        if isinstance(value, bool):
            raise ValueError("measurement values must be numeric, not boolean")
        return value


class MetricFreshness(TempoBaseModel):
    metric: str
    last_observed_at: datetime | None = None
    last_received_at: datetime | None = None
    source_type: str | None = None
    source_id: str | None = None
    quality: str | None = None
    freshness: str
    threshold_seconds: int | None = None


class TimelineEvent(TempoBaseModel):
    id: str
    metric_type: str
    observed_at: datetime
    received_at: datetime
    tz_offset_minutes: int
    value: float
    value_secondary: float | None = None
    unit: str
    source_type: str
    source_id: str | None = None
    device_id: str | None = None
    entry_method: str
    quality: str
    provenance: dict[str, object]
    deleted_at: datetime | None = None

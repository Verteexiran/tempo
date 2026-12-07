from __future__ import annotations

from enum import StrEnum


class MetricType(StrEnum):
    heart_rate = "heart_rate"
    steps = "steps"
    sleep_duration = "sleep_duration"
    blood_pressure = "blood_pressure"
    blood_glucose = "blood_glucose"
    spo2 = "spo2"
    weight = "weight"
    activity_minutes = "activity_minutes"


class SourceType(StrEnum):
    device = "device"
    health_platform = "health_platform"
    phone_sensor = "phone_sensor"
    import_ = "import"
    manual = "manual"


class EntryMethod(StrEnum):
    device_auto = "device_auto"
    platform_sync = "platform_sync"
    manual = "manual"
    imported = "imported"


class Quality(StrEnum):
    unknown = "unknown"
    valid = "valid"
    estimated = "estimated"
    invalid = "invalid"


MetricQuality = Quality


class Freshness(StrEnum):
    fresh = "fresh"
    stale = "stale"
    missing = "missing"
    unconfigured = "unconfigured"

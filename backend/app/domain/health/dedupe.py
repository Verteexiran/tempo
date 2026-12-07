"""Stable, timezone-independent measurement deduplication keys."""

from __future__ import annotations

import hashlib
import json
import math
from datetime import UTC, datetime
from decimal import Decimal, InvalidOperation

from .enums import MetricType


def dedupe_key(
    user_id: str,
    metric: MetricType,
    source_id: str | None,
    observed_at: datetime,
    value: float,
    unit: str,
    value_secondary: float | None = None,
) -> str:
    if observed_at.tzinfo is None or observed_at.utcoffset() is None:
        raise ValueError("observed_at must be timezone-aware")
    if not math.isfinite(value):
        raise ValueError("value must be a finite number")
    if value_secondary is not None and not math.isfinite(value_secondary):
        raise ValueError("value_secondary must be a finite number")
    try:
        normalized_value = format(Decimal(str(value)).normalize(), "f")
    except InvalidOperation as exc:
        raise ValueError("value must be a finite number") from exc

    payload = {
        "user_id": str(user_id),
        "metric": MetricType(metric).value,
        "source_id": source_id or "",
        "observed_at": observed_at.astimezone(UTC).isoformat(),
        "value": normalized_value,
        "value_secondary": (
            format(Decimal(str(value_secondary)).normalize(), "f")
            if value_secondary is not None
            else None
        ),
        "unit": unit.strip().lower(),
    }
    encoded = json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=True)
    return hashlib.sha256(encoded.encode("utf-8")).hexdigest()

"""Per-metric freshness based only on explicitly configured thresholds."""

from __future__ import annotations

import json
from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.clock import utc_now
from app.core.config import get_settings
from app.domain.health.enums import Freshness, MetricType
from app.models.measurement import Measurement
from app.schemas.measurement import MetricFreshness


class FreshnessService:
    def __init__(self, thresholds: dict[str, int] | None = None) -> None:
        self._thresholds = dict(thresholds or {})
        for metric, seconds in self._thresholds.items():
            if metric not in {item.value for item in MetricType}:
                raise ValueError(f"Unknown metric in freshness thresholds: {metric}")
            if isinstance(seconds, bool) or not isinstance(seconds, int) or seconds < 0:
                raise ValueError(f"Freshness threshold for {metric} must be a non-negative integer")

    @classmethod
    def from_settings(cls) -> FreshnessService:
        raw = get_settings().FRESHNESS_THRESHOLDS_JSON
        if not raw:
            return cls()
        try:
            parsed = json.loads(raw)
        except json.JSONDecodeError as exc:
            raise ValueError("FRESHNESS_THRESHOLDS_JSON must contain a JSON object") from exc
        if not isinstance(parsed, dict) or any(
            not isinstance(key, str) or isinstance(value, bool) or not isinstance(value, int)
            for key, value in parsed.items()
        ):
            raise ValueError("FRESHNESS_THRESHOLDS_JSON must map metric names to integer seconds")
        return cls(parsed)

    def threshold_for(self, metric: str) -> int | None:
        return self._thresholds.get(metric)

    async def freshness_for_metric(
        self,
        session: AsyncSession,
        *,
        user_id: UUID,
        metric: str,
        now: datetime | None = None,
    ) -> MetricFreshness:
        if metric not in {item.value for item in MetricType}:
            raise ValueError(f"Unknown metric: {metric}")

        result = await session.execute(
            select(Measurement)
            .where(
                Measurement.user_id == user_id,
                Measurement.metric_type == metric,
                Measurement.deleted_at.is_(None),
            )
            .order_by(Measurement.observed_at.desc(), Measurement.id.desc())
            .limit(1)
        )
        latest = result.scalars().first()
        threshold = self.threshold_for(metric)

        if latest is None:
            state = Freshness.missing
        elif threshold is None:
            state = Freshness.unconfigured
        else:
            current_time = now or utc_now()
            observed_at = latest.observed_at
            if observed_at.tzinfo is None:
                observed_at = observed_at.replace(tzinfo=UTC)
            age_seconds = (current_time - observed_at).total_seconds()
            state = Freshness.fresh if age_seconds <= threshold else Freshness.stale

        return MetricFreshness(
            metric=metric,
            last_observed_at=latest.observed_at if latest else None,
            last_received_at=latest.received_at if latest else None,
            source_type=latest.source_type if latest else None,
            source_id=latest.source_id if latest else None,
            quality=latest.quality if latest else None,
            freshness=state,
            threshold_seconds=threshold,
        )

    async def all_metrics(
        self,
        session: AsyncSession,
        *,
        user_id: UUID,
        now: datetime | None = None,
    ) -> list[MetricFreshness]:
        return [
            await self.freshness_for_metric(session, user_id=user_id, metric=metric.value, now=now)
            for metric in MetricType
        ]

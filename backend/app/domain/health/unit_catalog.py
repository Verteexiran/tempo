"""Allowed measurement units and physical unit conversions (no clinical logic)."""

from __future__ import annotations

from dataclasses import dataclass, field

from .enums import MetricType


@dataclass(frozen=True)
class UnitCatalog:
    allowed_units: dict[str, tuple[str, ...]] = field(
        default_factory=lambda: {
            MetricType.heart_rate.value: ("bpm",),
            MetricType.steps.value: ("count",),
            MetricType.sleep_duration.value: ("hours", "minutes"),
            MetricType.blood_pressure.value: ("mmHg",),
            MetricType.blood_glucose.value: ("mg/dL", "mmol/L"),
            MetricType.spo2.value: ("%",),
            MetricType.weight.value: ("kg", "lb"),
            MetricType.activity_minutes.value: ("minutes",),
        }
    )

    def get_allowed_units(self, metric_type: str | MetricType) -> tuple[str, ...]:
        return self.allowed_units.get(str(metric_type), ())

    def validate_unit(self, metric_type: str | MetricType, unit: str) -> bool:
        return unit in self.get_allowed_units(metric_type)

    def convert_value(
        self,
        value: float,
        from_unit: str,
        to_unit: str,
        metric_type: str | MetricType,
    ) -> float | None:
        if from_unit == to_unit:
            return value

        conversions: dict[tuple[str, str, str], float] = {
            ("blood_glucose", "mg/dL", "mmol/L"): 1 / 18.0182,
            ("blood_glucose", "mmol/L", "mg/dL"): 18.0182,
            ("weight", "kg", "lb"): 2.20462,
            ("weight", "lb", "kg"): 1 / 2.20462,
        }
        factor = conversions.get((str(metric_type), from_unit, to_unit))
        return value * factor if factor is not None else None

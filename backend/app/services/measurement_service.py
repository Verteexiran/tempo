"""Measurement business logic: validation, ingestion, correction and deletion."""

from __future__ import annotations

import math
import uuid
from datetime import UTC, datetime
from typing import Literal, NoReturn, NotRequired, TypedDict

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.clock import utc_now
from app.core.errors import ValidationFailedError
from app.domain.health.dedupe import dedupe_key
from app.domain.health.enums import EntryMethod, MetricType, Quality, SourceType
from app.domain.health.source_precedence import DEFAULT_SOURCE_PRECEDENCE, resolve_conflict
from app.domain.health.unit_catalog import UnitCatalog
from app.models.audit import AuditEvent, AuditOutcome
from app.models.measurement import Measurement
from app.repositories.measurement_repository import MeasurementRepository


class BatchResult(TypedDict):
    id: str | None
    status: Literal["succeeded", "duplicate", "rejected"]
    reason: str | None


class BatchMeasurementData(TypedDict):
    metric_type: str
    value_num: float
    unit: str
    observed_at: datetime
    source_type: str
    source_id: NotRequired[str | None]
    device_id: NotRequired[str | None]
    entry_method: NotRequired[str]
    quality: NotRequired[str]
    provenance: NotRequired[dict[str, object] | None]
    schema_version: NotRequired[str]
    value_secondary: NotRequired[float | None]
    tz_offset_minutes: NotRequired[int | None]


class MeasurementService:
    """Create, batch-ingest, correct and soft-delete measurements."""

    def __init__(self, repository: type[MeasurementRepository] | None = None) -> None:
        self._repository = repository or MeasurementRepository

    @staticmethod
    def _invalid(field: str, message: str, code: str = "measurement.invalid_field") -> NoReturn:
        raise ValidationFailedError(
            detail=message,
            code=code,
            errors=[{"field": field, "code": code, "message": message}],
        )

    @classmethod
    def _validate_fields(
        cls,
        *,
        metric_type: str,
        value_num: float,
        value_secondary: float | None,
        unit: str,
        observed_at: datetime,
        source_type: str,
        entry_method: str,
        quality: str,
        tz_offset_minutes: int | None,
    ) -> tuple[MetricType, SourceType, EntryMethod, Quality, datetime, int]:
        try:
            metric = MetricType(metric_type)
        except ValueError:
            cls._invalid("metric_type", "Unknown metric type")
        try:
            source = SourceType(source_type)
        except ValueError:
            cls._invalid("source_type", "Unknown source type")
        try:
            method = EntryMethod(entry_method)
        except ValueError:
            cls._invalid("entry_method", "Unknown entry method")
        try:
            quality_value = Quality(quality)
        except ValueError:
            cls._invalid("quality", "Unknown quality value")

        catalog = UnitCatalog()
        if not catalog.validate_unit(metric, unit):
            cls._invalid("unit", f"Unit '{unit}' is not allowed for {metric.value}")
        if not math.isfinite(value_num):
            cls._invalid("value", "Value must be finite")
        if value_num < 0:
            cls._invalid("value", "Value cannot be negative")
        if value_secondary is not None and (
            not math.isfinite(value_secondary) or value_secondary < 0
        ):
            cls._invalid("value_secondary", "Secondary value must be finite and non-negative")
        if metric == MetricType.blood_pressure and value_secondary is None:
            cls._invalid("value_secondary", "Blood pressure requires systolic and diastolic values")
        if metric != MetricType.blood_pressure and value_secondary is not None:
            cls._invalid("value_secondary", "Secondary value is only supported for blood pressure")
        if observed_at.tzinfo is None or observed_at.utcoffset() is None:
            cls._invalid("observed_at", "Timestamp must include a timezone")

        inferred_offset = observed_at.utcoffset()
        offset_minutes = (
            tz_offset_minutes
            if tz_offset_minutes is not None
            else int(inferred_offset.total_seconds() // 60)
            if inferred_offset
            else 0
        )
        if abs(offset_minutes) > 14 * 60:
            cls._invalid("tz_offset_minutes", "Timezone offset must be within +/-14 hours")
        return (
            metric,
            source,
            method,
            quality_value,
            observed_at.astimezone(UTC),
            int(offset_minutes),
        )

    async def create_one(
        self,
        session: AsyncSession,
        *,
        user_id: uuid.UUID,
        metric_type: str,
        value_num: float,
        unit: str,
        observed_at: datetime,
        source_type: str,
        source_id: str | None = None,
        device_id: str | None = None,
        entry_method: str = EntryMethod.manual.value,
        quality: str = Quality.unknown.value,
        provenance: dict[str, object] | None = None,
        schema_version: str = "v1.0",
        value_secondary: float | None = None,
        tz_offset_minutes: int | None = None,
    ) -> Measurement:
        metric, source, method, quality_value, observed_utc, offset = self._validate_fields(
            metric_type=metric_type,
            value_num=value_num,
            value_secondary=value_secondary,
            unit=unit,
            observed_at=observed_at,
            source_type=source_type,
            entry_method=entry_method,
            quality=quality,
            tz_offset_minutes=tz_offset_minutes,
        )
        key = dedupe_key(
            str(user_id), metric, source_id, observed_utc, value_num, unit, value_secondary
        )
        existing = await self._repository.get_by_dedupe_key(session, user_id, key)
        if existing is not None:
            return existing

        conflicts = await self._repository.get_conflicts(
            session,
            user_id=user_id,
            metric_type=metric.value,
            observed_at=observed_utc,
        )
        measurement = Measurement(
            id=uuid.uuid4(),
            user_id=user_id,
            metric_type=metric.value,
            value_num=value_num,
            value_secondary=value_secondary,
            unit=unit,
            observed_at=observed_utc,
            received_at=utc_now(),
            tz_offset_minutes=offset,
            source_type=source.value,
            source_id=source_id,
            device_id=device_id,
            entry_method=method.value,
            quality=quality_value.value,
            provenance=provenance or {},
            schema_version=schema_version,
            dedupe_key=key,
            is_preferred=False,
            deleted_at=None,
        )
        session.add(measurement)
        await session.flush()
        self._apply_precedence([*conflicts, measurement])
        return measurement

    @staticmethod
    def _apply_precedence(records: list[Measurement]) -> None:
        candidates = [(record, SourceType(record.source_type)) for record in records]
        resolved = resolve_conflict(candidates, DEFAULT_SOURCE_PRECEDENCE)
        for record, _source, preferred in resolved:
            record.is_preferred = preferred

    async def create_batch(
        self,
        session: AsyncSession,
        *,
        user_id: uuid.UUID,
        measurements_data: list[dict[str, object]],
    ) -> list[BatchResult]:
        """Validate each batch member independently and preserve replay idempotency."""
        results: list[BatchResult] = []
        for item in measurements_data:
            try:
                data = self._coerce_batch_item(item)
                key = dedupe_key(
                    str(user_id),
                    MetricType(data["metric_type"]),
                    data.get("source_id"),
                    data["observed_at"],
                    data["value_num"],
                    data["unit"],
                    data.get("value_secondary"),
                )
                existing = await self._repository.get_by_dedupe_key(session, user_id, key)
                if existing is not None:
                    results.append({"id": str(existing.id), "status": "duplicate", "reason": None})
                    continue
                record = await self.create_one(session, user_id=user_id, **data)
                results.append({"id": str(record.id), "status": "succeeded", "reason": None})
            except ValidationFailedError as exc:
                results.append({"id": None, "status": "rejected", "reason": exc.detail})
            except (KeyError, TypeError, ValueError) as exc:
                results.append({"id": None, "status": "rejected", "reason": f"Invalid item: {exc}"})
        return results

    @staticmethod
    def _coerce_batch_item(item: dict[str, object]) -> BatchMeasurementData:
        required = ("metric_type", "value", "unit", "observed_at", "source_type")
        missing = [field for field in required if field not in item]
        if missing:
            raise ValueError(f"Missing field(s): {', '.join(missing)}")
        value = item["value"]
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            raise ValueError("value must be numeric")
        secondary = item.get("value_secondary")
        if secondary is not None and (
            isinstance(secondary, bool) or not isinstance(secondary, (int, float))
        ):
            raise ValueError("value_secondary must be numeric")
        observed = item["observed_at"]
        if isinstance(observed, str):
            try:
                observed_at = datetime.fromisoformat(observed.replace("Z", "+00:00"))
            except ValueError as exc:
                raise ValueError("observed_at must be an ISO datetime") from exc
        elif isinstance(observed, datetime):
            observed_at = observed
        else:
            raise ValueError("observed_at must be an ISO datetime")
        metric_type = item["metric_type"]
        unit = item["unit"]
        source_type = item["source_type"]
        if (
            not isinstance(metric_type, str)
            or not isinstance(unit, str)
            or not isinstance(source_type, str)
        ):
            raise ValueError("metric_type, unit and source_type must be strings")
        source_id = item.get("source_id")
        device_id = item.get("device_id")
        entry_method = item.get("entry_method", EntryMethod.device_auto.value)
        quality = item.get("quality", Quality.unknown.value)
        schema_version = item.get("schema_version", "v1.0")
        if source_id is not None and not isinstance(source_id, str):
            raise ValueError("source_id must be a string")
        if device_id is not None and not isinstance(device_id, str):
            raise ValueError("device_id must be a string")
        if not isinstance(entry_method, str):
            raise ValueError("entry_method must be a string")
        if not isinstance(quality, str):
            raise ValueError("quality must be a string")
        if not isinstance(schema_version, str):
            raise ValueError("schema_version must be a string")
        provenance = item.get("provenance")
        if provenance is not None and (
            not isinstance(provenance, dict) or any(not isinstance(key, str) for key in provenance)
        ):
            raise ValueError("provenance must be an object with string keys")
        if isinstance(provenance, dict):
            provenance = {key: value_ for key, value_ in provenance.items() if isinstance(key, str)}
        offset = item.get("tz_offset_minutes")
        if offset is not None and (isinstance(offset, bool) or not isinstance(offset, int)):
            raise ValueError("tz_offset_minutes must be an integer")
        result: BatchMeasurementData = {
            "metric_type": metric_type,
            "value_num": float(value),
            "unit": unit,
            "observed_at": observed_at,
            "source_type": source_type,
            "source_id": source_id,
            "device_id": device_id,
            "entry_method": entry_method,
            "quality": quality,
            "provenance": provenance,
            "schema_version": schema_version,
            "value_secondary": float(secondary) if secondary is not None else None,
            "tz_offset_minutes": offset,
        }
        return result

    async def correct(
        self,
        session: AsyncSession,
        *,
        user_id: uuid.UUID,
        original_measurement: Measurement,
        new_value: float,
        new_unit: str | None = None,
        new_value_secondary: float | None = None,
        new_source_type: str | None = None,
        new_source_id: str | None = None,
        new_entry_method: str | None = None,
        new_provenance: dict[str, object] | None = None,
    ) -> Measurement:
        unit = new_unit or original_measurement.unit
        value_secondary = (
            new_value_secondary
            if new_value_secondary is not None
            else original_measurement.value_secondary
        )
        metric, source, method, quality_value, observed_utc, offset = self._validate_fields(
            metric_type=original_measurement.metric_type,
            value_num=new_value,
            value_secondary=value_secondary,
            unit=unit,
            observed_at=original_measurement.observed_at,
            source_type=new_source_type or original_measurement.source_type,
            entry_method=new_entry_method or original_measurement.entry_method,
            quality=original_measurement.quality,
            tz_offset_minutes=original_measurement.tz_offset_minutes,
        )
        source_id = new_source_id if new_source_id is not None else original_measurement.source_id
        key = dedupe_key(
            str(user_id), metric, source_id, observed_utc, new_value, unit, value_secondary
        )
        if await self._repository.get_by_dedupe_key(session, user_id, key) is not None:
            self._invalid(
                "value",
                "This correction duplicates an existing record",
                "measurement.duplicate",
            )

        correction = Measurement(
            id=uuid.uuid4(),
            user_id=user_id,
            metric_type=metric.value,
            value_num=new_value,
            value_secondary=value_secondary,
            unit=unit,
            observed_at=observed_utc,
            received_at=utc_now(),
            tz_offset_minutes=offset,
            source_type=source.value,
            source_id=source_id,
            device_id=original_measurement.device_id,
            entry_method=method.value,
            quality=quality_value.value,
            provenance=(
                new_provenance
                if new_provenance is not None
                else dict(original_measurement.provenance)
            ),
            schema_version=original_measurement.schema_version,
            dedupe_key=key,
            corrects_id=original_measurement.id,
            is_preferred=True,
        )
        session.add(correction)
        await session.flush()

        conflicts = await self._repository.get_conflicts(
            session,
            user_id=user_id,
            metric_type=metric.value,
            observed_at=observed_utc,
        )
        for record in conflicts:
            record.is_preferred = record.id == correction.id

        session.add(
            AuditEvent(
                actor_user_id=user_id,
                action="measurement_corrected",
                entity_type="measurement",
                entity_id=original_measurement.id,
                outcome=AuditOutcome.success,
                request_id=str(uuid.uuid4()),
                event_metadata={
                    "original_dedupe_key": original_measurement.dedupe_key,
                    "new_dedupe_key": key,
                    "field_corrected": "value",
                },
            )
        )
        return correction

    async def soft_delete(
        self,
        session: AsyncSession,
        *,
        measurement: Measurement,
        user_id: uuid.UUID,
        reason: str = "manual_revocation",
    ) -> None:
        measurement.deleted_at = utc_now()
        measurement.is_preferred = False
        session.add(measurement)
        remaining = await self._repository.get_conflicts(
            session,
            user_id=user_id,
            metric_type=measurement.metric_type,
            observed_at=measurement.observed_at,
        )
        self._apply_precedence(remaining)
        session.add(
            AuditEvent(
                actor_user_id=user_id,
                action="measurement_deleted",
                entity_type="measurement",
                entity_id=measurement.id,
                outcome=AuditOutcome.success,
                request_id=str(uuid.uuid4()),
                event_metadata={"reason": reason},
            )
        )

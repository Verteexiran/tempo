from __future__ import annotations

import ast
import subprocess
import sys
import uuid
from datetime import UTC, datetime, timedelta, timezone
from pathlib import Path
from types import SimpleNamespace

import pytest

from app.api.v1.endpoints.measurements import _overall_batch_status
from app.domain.health.dedupe import dedupe_key
from app.domain.health.enums import MetricType, SourceType
from app.domain.health.source_precedence import SourcePrecedence, resolve_conflict
from app.domain.health.unit_catalog import UnitCatalog
from app.models.audit import AuditEvent
from app.models.measurement import Measurement
from app.schemas.common import AsyncStatus
from app.schemas.measurement import BatchItemResult
from app.services.freshness_service import FreshnessService
from app.services.measurement_service import MeasurementService


class InMemorySession:
    def __init__(self) -> None:
        self.records: list[Measurement] = []
        self.audits: list[AuditEvent] = []

    def add(self, item: Measurement | AuditEvent) -> None:
        if isinstance(item, Measurement):
            item.created_at = datetime.now(UTC)
            self.records.append(item)
        else:
            self.audits.append(item)

    async def flush(self) -> None:
        return None


class InMemoryMeasurementRepository:
    @staticmethod
    async def get_by_dedupe_key(
        session: InMemorySession, user_id: uuid.UUID, key: str
    ) -> Measurement | None:
        return next(
            (
                record
                for record in session.records
                if record.user_id == user_id and record.dedupe_key == key
            ),
            None,
        )

    @staticmethod
    async def get_conflicts(
        session: InMemorySession,
        *,
        user_id: uuid.UUID,
        metric_type: str,
        observed_at: datetime,
    ) -> list[Measurement]:
        return [
            record
            for record in session.records
            if record.user_id == user_id
            and record.metric_type == metric_type
            and record.observed_at == observed_at
            and record.deleted_at is None
        ]


def _record(**overrides: object) -> SimpleNamespace:
    defaults: dict[str, object] = {
        "observed_at": datetime.now(UTC),
        "received_at": datetime.now(UTC),
        "source_type": "device",
        "source_id": "sensor-1",
        "quality": "valid",
    }
    return SimpleNamespace(**(defaults | overrides))


@pytest.mark.parametrize(
    ("metric", "value", "unit", "converted_unit"),
    [
        ("blood_glucose", 90.0, "mg/dL", "mmol/L"),
        ("weight", 70.0, "kg", "lb"),
    ],
)
def test_unit_conversions_round_trip(
    metric: str, value: float, unit: str, converted_unit: str
) -> None:
    catalog = UnitCatalog()
    converted = catalog.convert_value(value, unit, converted_unit, metric)
    assert converted is not None
    round_trip = catalog.convert_value(converted, converted_unit, unit, metric)
    assert round_trip == pytest.approx(value)


def test_dedupe_key_normalizes_same_instant_across_timezone_offsets() -> None:
    user_id = str(uuid.uuid4())
    utc_instant = datetime(2026, 12, 7, 21, 0, tzinfo=UTC)
    local_midnight = utc_instant.astimezone(timezone(timedelta(hours=3)))
    assert local_midnight.day == 8
    assert dedupe_key(user_id, MetricType.steps, "phone", utc_instant, 0, "count") == dedupe_key(
        user_id, MetricType.steps, "phone", local_midnight, 0.0, "count"
    )
    assert dedupe_key(user_id, MetricType.steps, "phone", utc_instant, 0, "count") != dedupe_key(
        str(uuid.uuid4()), MetricType.steps, "phone", utc_instant, 0, "count"
    )


def test_blood_pressure_dedupe_includes_diastolic_value() -> None:
    observed_at = datetime.now(UTC)
    args = (str(uuid.uuid4()), MetricType.blood_pressure, "cuff", observed_at, 120, "mmHg")
    assert dedupe_key(*args, value_secondary=80) != dedupe_key(*args, value_secondary=79)


def test_domain_package_imports_without_frameworks() -> None:
    result = subprocess.run(
        [
            sys.executable,
            "-c",
            (
                "import sys; import app.domain.health; "
                "assert not any(name == 'fastapi' or name.startswith('fastapi.') "
                "or name == 'sqlalchemy' or name.startswith('sqlalchemy.') "
                "for name in sys.modules)"
            ),
        ],
        check=False,
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0, result.stderr


def test_domain_sources_do_not_import_frameworks() -> None:
    root = Path(__file__).resolve().parents[2] / "app" / "domain" / "health"
    prohibited = {"fastapi", "sqlalchemy"}
    for path in root.glob("*.py"):
        tree = ast.parse(path.read_text(encoding="utf-8"))
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                imports = {alias.name.split(".", 1)[0] for alias in node.names}
            elif isinstance(node, ast.ImportFrom) and node.module:
                imports = {node.module.split(".", 1)[0]}
            else:
                continue
            assert imports.isdisjoint(prohibited), f"Framework import in {path.name}"


def test_source_precedence_keeps_all_candidates_and_marks_one() -> None:
    ordered = SourcePrecedence((SourceType.device, SourceType.health_platform, SourceType.manual))
    records = [("manual-record", SourceType.manual), ("device-record", SourceType.device)]
    resolved = resolve_conflict(records, ordered)
    assert len(resolved) == 2
    assert [record for record, _, _ in resolved] == ["manual-record", "device-record"]
    assert [record for record, _, preferred in resolved if preferred] == ["device-record"]


def test_replayed_batch_with_only_duplicates_is_succeeded() -> None:
    result = _overall_batch_status([BatchItemResult(id="record-1", status="duplicate")])
    assert result == AsyncStatus.succeeded


class FreshnessSession:
    def __init__(self, record: SimpleNamespace | None) -> None:
        self.record = record
        self.statement: object | None = None

    async def execute(self, statement: object) -> SimpleNamespace:
        self.statement = statement
        return SimpleNamespace(scalars=lambda: SimpleNamespace(first=lambda: self.record))


@pytest.mark.asyncio
async def test_freshness_distinguishes_empty_zero_and_unconfigured() -> None:
    user_id = uuid.uuid4()
    service = FreshnessService({"steps": 60})
    missing_session = FreshnessSession(None)
    missing = await service.freshness_for_metric(missing_session, user_id=user_id, metric="steps")
    zero_record = _record(
        observed_at=datetime.now(UTC),
        value_num=0,
        received_at=datetime.now(UTC),
        metric_type="steps",
    )
    fresh_zero = await service.freshness_for_metric(
        FreshnessSession(zero_record),
        user_id=user_id,
        metric="steps",
    )
    unconfigured = await FreshnessService().freshness_for_metric(
        FreshnessSession(_record(metric_type="heart_rate")),
        user_id=user_id,
        metric="heart_rate",
    )
    assert missing.freshness == "missing"
    assert missing.last_observed_at is None
    assert "measurements.user_id" in str(missing_session.statement)
    assert fresh_zero.freshness == "fresh"
    assert fresh_zero.last_observed_at is not None
    assert unconfigured.freshness == "unconfigured"


@pytest.mark.asyncio
async def test_freshness_uses_observed_time_and_stale_threshold() -> None:
    user_id = uuid.uuid4()
    now = datetime.now(UTC)
    record = _record(
        observed_at=now - timedelta(seconds=120),
        received_at=now,
        metric_type="heart_rate",
    )
    result = await FreshnessService({"heart_rate": 60}).freshness_for_metric(
        FreshnessSession(record),
        user_id=user_id,
        metric="heart_rate",
        now=now,
    )
    assert result.freshness == "stale"
    assert result.last_observed_at == record.observed_at


@pytest.mark.asyncio
async def test_batch_replay_conflict_resolution_correction_and_audit() -> None:
    session = InMemorySession()
    user_id = uuid.uuid4()
    service = MeasurementService(repository=InMemoryMeasurementRepository)
    observed_at = datetime(2026, 12, 7, 23, 30, tzinfo=timezone(timedelta(hours=-2)))
    item: dict[str, object] = {
        "metric_type": "steps",
        "value": 0,
        "unit": "count",
        "observed_at": observed_at,
        "source_type": "manual",
        "entry_method": "manual",
    }
    first = await service.create_batch(session, user_id=user_id, measurements_data=[item])
    replay = await service.create_batch(session, user_id=user_id, measurements_data=[item])
    assert first[0]["status"] == "succeeded"
    assert replay[0]["status"] == "duplicate"
    assert len(session.records) == 1
    assert session.records[0].observed_at.day == 8
    assert session.records[0].tz_offset_minutes == -120

    device = await service.create_one(
        session,
        user_id=user_id,
        metric_type="steps",
        value_num=3,
        unit="count",
        observed_at=observed_at,
        source_type="device",
        entry_method="device_auto",
    )
    assert len(session.records) == 2
    assert sum(record.is_preferred for record in session.records) == 1
    assert device.is_preferred

    correction = await service.correct(
        session,
        user_id=user_id,
        original_measurement=device,
        new_value=4,
    )
    correction_of_correction = await service.correct(
        session,
        user_id=user_id,
        original_measurement=correction,
        new_value=5,
    )
    assert correction.corrects_id == device.id
    assert correction_of_correction.corrects_id == correction.id
    assert len(session.audits) == 2
    await service.soft_delete(
        session,
        measurement=correction_of_correction,
        user_id=user_id,
    )
    assert correction_of_correction.deleted_at is not None
    assert not correction_of_correction.is_preferred
    assert session.audits[-1].action == "measurement_deleted"


@pytest.mark.asyncio
async def test_batch_rejects_nonfinite_negative_and_invalid_measurements() -> None:
    session = InMemorySession()
    service = MeasurementService(repository=InMemoryMeasurementRepository)
    user_id = uuid.uuid4()
    observed_at = datetime.now(UTC)
    base: dict[str, object] = {
        "metric_type": "heart_rate",
        "value": 72,
        "unit": "bpm",
        "observed_at": observed_at,
        "source_type": "device",
    }
    results = await service.create_batch(
        session,
        user_id=user_id,
        measurements_data=[
            base | {"value": float("inf")},
            base | {"value": -1},
            base | {"unit": "stones"},
            base | {"observed_at": "not-a-date"},
        ],
    )
    assert [result["status"] for result in results] == ["rejected"] * 4
    assert not session.records

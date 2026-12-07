from __future__ import annotations

import uuid
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from types import SimpleNamespace

import fakeredis.aioredis as fakeredis
import httpx
import pytest
from fastapi import FastAPI

import app.api.deps as deps_module
import app.core.redis as redis_module
from app.api.deps import require_active_user
from app.core.config import Settings
from app.db.session import get_db
from app.domain.health.enums import Freshness
from app.main import create_app
from app.models.measurement import Measurement
from app.models.user import OnboardingState, User, UserStatus
from app.repositories.measurement_repository import MeasurementRepository
from app.schemas.measurement import MetricFreshness
from app.services.freshness_service import FreshnessService
from app.services.measurement_service import MeasurementService


@pytest.fixture
def api_state(
    monkeypatch: pytest.MonkeyPatch,
    redis_client: fakeredis.FakeRedis,
) -> tuple[FastAPI, User]:
    app = create_app(
        Settings(
            APP_ENV="test",
            DATABASE_URL="postgresql+asyncpg://localhost/tempo_api_test",
            JWT_SECRET="measurement-api-test",
            PHONE_HASH_PEPPER="measurement-api-test",
            DATA_ENCRYPTION_KEY="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
        )
    )
    user = User(
        id=uuid.uuid4(),
        phone_hash="test-hash",
        phone_encrypted="test-encrypted",
        status=UserStatus.active,
        onboarding_state=OnboardingState.completed,
    )

    class ConsentSession:
        async def __aenter__(self) -> ConsentSession:
            return self

        async def __aexit__(self, *_args: object) -> None:
            return None

        async def execute(self, _statement: object) -> SimpleNamespace:
            granted = SimpleNamespace(decision="granted")
            return SimpleNamespace(scalars=lambda: SimpleNamespace(first=lambda: granted))

    async def override_db() -> AsyncIterator[object]:
        yield object()

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[require_active_user] = lambda: user
    monkeypatch.setattr(deps_module, "async_session_factory", ConsentSession)
    monkeypatch.setattr(redis_module, "_client", redis_client)
    return app, user


def _measurement(user_id: uuid.UUID) -> Measurement:
    now = datetime.now(UTC)
    return Measurement(
        id=uuid.uuid4(),
        user_id=user_id,
        metric_type="steps",
        value_num=0,
        value_secondary=None,
        unit="count",
        observed_at=now,
        received_at=now,
        tz_offset_minutes=0,
        source_type="manual",
        source_id=None,
        device_id=None,
        entry_method="manual",
        quality="valid",
        provenance={"context": "quick_log"},
        schema_version="v1.0",
        dedupe_key="a" * 64,
        corrects_id=None,
        is_preferred=True,
        deleted_at=None,
        created_at=now,
    )


@asynccontextmanager
async def _client(app: FastAPI) -> AsyncIterator[httpx.AsyncClient]:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        yield client


@pytest.mark.asyncio
async def test_manual_measurement_requires_idempotency_and_preserves_provenance(
    api_state: tuple[FastAPI, User],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    app, user = api_state
    record = _measurement(user.id)
    received: dict[str, object] = {}

    async def create_one(
        _self: MeasurementService,
        _session: object,
        **kwargs: object,
    ) -> Measurement:
        received.update(kwargs)
        return record

    monkeypatch.setattr(MeasurementService, "create_one", create_one)
    payload = {
        "metric_type": "steps",
        "value": 0,
        "unit": "count",
        "observed_at": record.observed_at.isoformat(),
        "source_type": "device",
        "entry_method": "device_auto",
        "quality": "valid",
    }
    async with _client(app) as client:
        missing_key = await client.post("/api/v1/measurements", json=payload)
        response = await client.post(
            "/api/v1/measurements",
            json=payload,
            headers={"Idempotency-Key": "manual_entry_1"},
        )
    assert missing_key.status_code == 422
    assert response.status_code == 201
    assert response.json()["value"] == 0
    assert response.json()["source_type"] == "manual"
    assert response.json()["entry_method"] == "manual"
    assert received["source_type"] == "manual"


@pytest.mark.asyncio
async def test_batch_returns_partial_per_item_results(
    api_state: tuple[FastAPI, User],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    app, user = api_state

    async def create_batch(
        _self: MeasurementService,
        _session: object,
        *,
        user_id: uuid.UUID,
        measurements_data: list[dict[str, object]],
    ) -> list[dict[str, str | None]]:
        assert user_id == user.id
        assert len(measurements_data) == 2
        return [
            {"id": "record-1", "status": "succeeded", "reason": None},
            {"id": None, "status": "rejected", "reason": "value cannot be negative"},
        ]

    monkeypatch.setattr(MeasurementService, "create_batch", create_batch)
    async with _client(app) as client:
        response = await client.post(
            "/api/v1/measurements/batch",
            json={"items": [{"value": 1}, {"value": -1}]},
        )
    assert response.status_code == 200
    assert response.json()["overall_status"] == "partial"
    assert [item["status"] for item in response.json()["items"]] == ["succeeded", "rejected"]


@pytest.mark.asyncio
async def test_revoked_health_consent_returns_403(
    api_state: tuple[FastAPI, User],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    app, _user = api_state

    class RevokedConsentSession:
        async def __aenter__(self) -> RevokedConsentSession:
            return self

        async def __aexit__(self, *_args: object) -> None:
            return None

        async def execute(self, _statement: object) -> SimpleNamespace:
            revoked = SimpleNamespace(decision="revoked")
            return SimpleNamespace(scalars=lambda: SimpleNamespace(first=lambda: revoked))

    monkeypatch.setattr(deps_module, "async_session_factory", RevokedConsentSession)
    async with _client(app) as client:
        response = await client.get("/api/v1/health/freshness")
    assert response.status_code == 403
    assert response.json()["code"] == "consent.required"


@pytest.mark.asyncio
async def test_measurement_ownership_and_empty_page(
    api_state: tuple[FastAPI, User],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    app, _user = api_state

    async def no_owned_record(*_args: object, **_kwargs: object) -> None:
        return None

    record = _measurement(_user.id)
    page_calls: list[object] = []

    async def page(
        *_args: object,
        **kwargs: object,
    ) -> tuple[list[Measurement], bool]:
        page_calls.append(kwargs["cursor"])
        if kwargs["cursor"] is None:
            return [record], True
        return [], False

    monkeypatch.setattr(MeasurementRepository, "get_owned", staticmethod(no_owned_record))
    monkeypatch.setattr(MeasurementRepository, "list_page", staticmethod(page))
    async with _client(app) as client:
        missing = await client.get(f"/api/v1/measurements/{uuid.uuid4()}")
        first_page = await client.get("/api/v1/measurements?limit=1")
        next_cursor = first_page.json()["next_cursor"]
        second_page = await client.get(
            "/api/v1/measurements",
            params={"limit": 1, "cursor": next_cursor},
        )
    assert missing.status_code == 404
    assert first_page.status_code == 200
    assert first_page.json()["items"][0]["value"] == 0
    assert next_cursor
    assert second_page.status_code == 200
    assert second_page.json() == {"items": [], "next_cursor": None}
    assert page_calls[1] is not None


@pytest.mark.asyncio
async def test_freshness_route_uses_current_user_and_reports_configured_state(
    api_state: tuple[FastAPI, User],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    app, user = api_state

    class FakeFreshnessService:
        async def all_metrics(
            self,
            _session: object,
            *,
            user_id: uuid.UUID,
        ) -> list[MetricFreshness]:
            assert user_id == user.id
            return [
                MetricFreshness(
                    metric="steps",
                    freshness=Freshness.unconfigured,
                    threshold_seconds=None,
                )
            ]

    monkeypatch.setattr(
        FreshnessService,
        "from_settings",
        classmethod(lambda _cls: FakeFreshnessService()),
    )
    async with _client(app) as client:
        response = await client.get("/api/v1/health/freshness")
    assert response.status_code == 200
    assert response.json()[0]["freshness"] == "unconfigured"

from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

import fakeredis.aioredis as fakeredis
import httpx
import pytest
from fastapi import FastAPI

import app.core.redis as redis_module
from app.core.config import Settings
from app.main import create_app


@pytest.fixture
def api_app(monkeypatch) -> tuple[FastAPI, fakeredis.FakeRedis, list[int]]:
    client = fakeredis.FakeRedis(decode_responses=True)
    monkeypatch.setattr(redis_module, "_client", client)
    app = create_app(
        Settings(
            APP_ENV="test",
            DATABASE_URL="postgresql+asyncpg://localhost/test",
            JWT_SECRET="test-secret",
            PHONE_HASH_PEPPER="test-pepper",
            DATA_ENCRYPTION_KEY="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
        )
    )
    calls = [0]

    @app.post("/test-idempotent")
    async def create_test() -> dict[str, str]:
        calls[0] += 1
        return {"status": "created"}

    return app, client, calls


@asynccontextmanager
async def _http_client(app: FastAPI) -> AsyncIterator[httpx.AsyncClient]:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        yield client


@pytest.mark.asyncio
async def test_idempotency_middleware_is_wired_into_app(api_app) -> None:
    app, _redis, calls = api_app
    async with _http_client(app) as client:
        headers = {"Idempotency-Key": "api_key_1"}
        first = await client.post("/test-idempotent", headers=headers, json={"a": 1})
        replay = await client.post("/test-idempotent", headers=headers, json={"a": 1})
        mismatch = await client.post("/test-idempotent", headers=headers, json={"a": 2})
        invalid = await client.post("/test-idempotent", headers={"Idempotency-Key": "short"})

    assert first.status_code == replay.status_code == 200
    assert replay.headers["Idempotent-Replay"] == "true"
    assert mismatch.status_code == 409
    assert mismatch.json()["code"] == "idempotency.key_reuse"
    assert invalid.status_code == 400
    assert invalid.json()["code"] == "idempotency.invalid_key"
    assert calls == [1]

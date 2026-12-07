from __future__ import annotations

import asyncio
import base64
import hashlib
import json
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from unittest.mock import patch

import fakeredis.aioredis as fakeredis
import httpx
import pytest
from fastapi import FastAPI

import app.core.redis as redis_module
from app.core.config import Settings
from app.main import create_app


@pytest.fixture
def idempotency_env(monkeypatch) -> tuple[FastAPI, fakeredis.FakeRedis, list[int]]:
    fake = fakeredis.FakeRedis(decode_responses=True)
    monkeypatch.setattr(redis_module, "_client", fake)
    settings = Settings(
        APP_ENV="test",
        DATABASE_URL="postgresql+asyncpg://localhost/test",
        JWT_SECRET="test-secret",
        PHONE_HASH_PEPPER="test-pepper",
        DATA_ENCRYPTION_KEY="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
    )
    app = create_app(settings)
    calls = [0]

    @app.post("/echo")
    async def echo() -> dict[str, str]:
        calls[0] += 1
        return {"status": "ok"}

    return app, fake, calls


@asynccontextmanager
async def _client_for(app: FastAPI) -> AsyncIterator[httpx.AsyncClient]:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        yield client


@pytest.mark.asyncio
async def test_idempotency_stores_response_and_replays_identically(
    idempotency_env,
) -> None:
    app, fake, calls = idempotency_env
    async with _client_for(app) as client:
        headers = {"Idempotency-Key": "replay_key_1"}
        first = await client.post("/echo", headers=headers, json={"a": 1})
        replay = await client.post("/echo", headers=headers, json={"a": 1})

    assert first.status_code == replay.status_code == 200
    assert first.json() == replay.json() == {"status": "ok"}
    assert first.headers.get("Idempotent-Replay") is None
    assert replay.headers["Idempotent-Replay"] == "true"
    assert calls == [1]

    storage_key = f"idempotency:{hashlib.sha256(b'anon').hexdigest()}:replay_key_1"
    stored = json.loads(await fake.get(storage_key))
    assert stored["status"] == 200
    assert base64.b64decode(stored["body"]) == first.content


@pytest.mark.asyncio
async def test_idempotency_rejects_key_reuse_for_different_request(idempotency_env) -> None:
    app, _fake, _calls = idempotency_env
    async with _client_for(app) as client:
        await client.post("/echo", headers={"Idempotency-Key": "mismatch_1"}, json={"a": 1})
        response = await client.post(
            "/echo", headers={"Idempotency-Key": "mismatch_1"}, json={"a": 2}
        )
    assert response.status_code == 409
    assert response.json()["code"] == "idempotency.key_reuse"


@pytest.mark.asyncio
async def test_idempotency_rejects_invalid_key_and_in_progress_request(
    idempotency_env,
) -> None:
    app, fake, _calls = idempotency_env
    async with _client_for(app) as client:
        invalid = await client.post("/echo", headers={"Idempotency-Key": "short"})
        pending_key = f"idempotency:{hashlib.sha256(b'anon').hexdigest()}:pending_1"
        await fake.set(
            pending_key,
            json.dumps(
                {
                    "request_hash": hashlib.sha256(b'POST\0/echo\0\0{"a":1}').hexdigest(),
                    "pending": True,
                }
            ),
            ex=60,
        )
        pending = await client.post(
            "/echo", headers={"Idempotency-Key": "pending_1"}, json={"a": 1}
        )
    assert invalid.status_code == 400
    assert invalid.json()["code"] == "idempotency.invalid_key"
    assert pending.status_code == 409
    assert pending.json()["code"] == "idempotency.in_progress"


@pytest.mark.asyncio
async def test_idempotency_entry_expires(idempotency_env) -> None:
    app, _fake, calls = idempotency_env
    async with _client_for(app) as client:
        with patch("app.core.idempotency.TTL_SECONDS", 1):
            first = await client.post(
                "/echo", headers={"Idempotency-Key": "expiry_key_1"}, json={"a": 1}
            )
        await asyncio.sleep(1.1)
        second = await client.post(
            "/echo", headers={"Idempotency-Key": "expiry_key_1"}, json={"a": 1}
        )
    assert first.status_code == second.status_code == 200
    assert second.headers.get("Idempotent-Replay") is None
    assert calls == [2]

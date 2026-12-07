"""Readiness and liveness health endpoint tests."""

from __future__ import annotations

from unittest.mock import AsyncMock

import pytest

from app.core.redis import get_redis
from app.db.session import get_db


class _FailingRedis:
    async def ping(self):
        raise Exception("redis down")

    async def set(self, *args, **kwargs):
        raise Exception("redis down")

    async def get(self, *args, **kwargs):
        raise Exception("redis down")

    async def aclose(self) -> None:
        return None


async def _failing_execute(*args, **kwargs):
    raise Exception("db down")


async def _hanging_execute(*args, **kwargs):
    import asyncio

    await asyncio.sleep(10)


@pytest.mark.asyncio
async def test_health_ready_success(client) -> None:
    """GET /api/v1/health/ready returns 200 when DB and Redis respond."""
    response = await client.get("/api/v1/health/ready")
    assert response.status_code == 200
    assert response.json() == {"status": "ready"}


@pytest.mark.asyncio
async def test_health_ready_db_failure(client, app) -> None:
    """503 with errors=[{dependency: database}] when the DB check fails."""

    async def failing_db() -> AsyncMock:
        session = AsyncMock()
        session.execute = AsyncMock(side_effect=_failing_execute)
        yield session

    app.dependency_overrides[get_db] = failing_db
    try:
        response = await client.get("/api/v1/health/ready")
        assert response.status_code == 503
        body = response.json()
        assert body["code"] == "dependency_unavailable"
        assert body["errors"] == [{"dependency": "database"}]
    finally:
        app.dependency_overrides.pop(get_db, None)


@pytest.mark.asyncio
async def test_health_ready_redis_failure(client, app, monkeypatch) -> None:
    """503 with errors=[{dependency: redis}] when the Redis check fails."""

    def failing_redis() -> _FailingRedis:
        return _FailingRedis()

    from app.api.v1.endpoints import health as health_module

    monkeypatch.setattr(
        health_module,
        "create_redis_client",
        lambda settings: _FailingRedis(),
    )
    app.dependency_overrides[get_redis] = failing_redis
    try:
        response = await client.get("/api/v1/health/ready")
        assert response.status_code == 503
        body = response.json()
        assert body["code"] == "dependency_unavailable"
        assert body["errors"] == [{"dependency": "redis"}]
    finally:
        app.dependency_overrides.pop(get_redis, None)


@pytest.mark.asyncio
async def test_health_ready_db_timeout(client, app) -> None:
    """503 when the DB check exceeds the 2s timeout."""

    async def hanging_db():
        session = AsyncMock()
        session.execute = AsyncMock(side_effect=_hanging_execute)
        yield session

    app.dependency_overrides[get_db] = hanging_db
    try:
        response = await client.get("/api/v1/health/ready")
        assert response.status_code == 503
        body = response.json()
        assert body["code"] == "dependency_unavailable"
        assert body["errors"] == [{"dependency": "database"}]
    finally:
        app.dependency_overrides.pop(get_db, None)


@pytest.mark.asyncio
async def test_health_live(client) -> None:
    """GET /api/v1/health/live returns 200 and {\"status\":\"ok\"}."""
    response = await client.get("/api/v1/health/live")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

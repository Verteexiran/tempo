"""Unit tests for middleware: request id, security headers, CORS disabled."""

from __future__ import annotations

import uuid

import httpx
import pytest
from fastapi import FastAPI

from app.core.config import Settings
from app.core.middleware import RequestIdMiddleware, SecurityHeadersMiddleware, configure_cors


def _settings(cors_origins: list[str] | None = None) -> Settings:
    return Settings(
        DATABASE_URL="postgresql+asyncpg://localhost/test",
        JWT_SECRET="test-secret",
        PHONE_HASH_PEPPER="test-pepper",
        DATA_ENCRYPTION_KEY="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
        CORS_ORIGINS=cors_origins or [],
    )


def _make_app() -> FastAPI:
    app = FastAPI()

    @app.get("/test")
    def test_endpoint() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/api/test")
    def api_test_endpoint() -> dict[str, str]:
        return {"status": "ok"}

    app.add_middleware(RequestIdMiddleware)
    app.add_middleware(SecurityHeadersMiddleware)
    return app


async def _get(
    app: FastAPI, path: str = "/test", headers: dict[str, str] | None = None
) -> httpx.Response:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        return await client.get(path, headers=headers)


@pytest.mark.asyncio
async def test_request_id_propagates_client_provided_uuid() -> None:
    app = _make_app()
    rid = str(uuid.uuid4())
    response = await _get(app, headers={"X-Request-ID": rid})
    assert response.status_code == 200
    assert response.headers["X-Request-ID"] == rid


@pytest.mark.asyncio
async def test_request_id_generates_when_missing() -> None:
    app = _make_app()
    response = await _get(app)
    assert response.status_code == 200
    rid = response.headers["X-Request-ID"]
    uuid.UUID(rid)  # raises if not a valid UUID


@pytest.mark.asyncio
async def test_request_id_generates_when_invalid() -> None:
    app = _make_app()
    response = await _get(app, headers={"X-Request-ID": "not-a-uuid"})
    assert response.status_code == 200
    rid = response.headers["X-Request-ID"]
    assert rid != "not-a-uuid"
    uuid.UUID(rid)


@pytest.mark.asyncio
async def test_security_headers() -> None:
    app = _make_app()
    response = await _get(app, "/api/test")
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["Cache-Control"] == "no-store"
    assert response.headers["X-Frame-Options"] == "DENY"


@pytest.mark.asyncio
async def test_cors_disabled_by_default() -> None:
    app = FastAPI()

    @app.get("/test")
    def test_endpoint() -> dict[str, str]:
        return {"status": "ok"}

    configure_cors(app, _settings())
    response = await _get(app, headers={"Origin": "http://evil.com"})
    assert "access-control-allow-origin" not in response.headers


@pytest.mark.asyncio
async def test_cors_enabled_when_origins_configured() -> None:
    app = FastAPI()

    @app.get("/test")
    def test_endpoint() -> dict[str, str]:
        return {"status": "ok"}

    settings = _settings(["https://example.com"])
    configure_cors(app, settings)
    response = await _get(app, headers={"Origin": "https://example.com"})
    assert response.headers["access-control-allow-origin"] == "https://example.com"

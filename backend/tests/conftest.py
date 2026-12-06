"""Conftest for TEMPO backend tests."""

import httpx
import pytest
from fastapi import FastAPI

from app.core.config import Settings


@pytest.fixture
def settings() -> Settings:
    """Test settings with valid dummy values (APP_ENV='test', no real secrets)."""
    return Settings(
        APP_ENV="test",
        DATABASE_URL="sqlite+async:///:memory:",
        TEST_DATABASE_URL="sqlite+async:///:memory:",
        REDIS_URL="redis://localhost:6379/0",
        JWT_SECRET="test-secret-do-not-use-in-production",
        PHONE_HASH_PEPPER="test-pepper-do-not-use-in-production",
        DATA_ENCRYPTION_KEY="test-key-do-not-use-in-production",
        LOG_LEVEL="TEST",
    )


@pytest.fixture
def app(settings: Settings) -> FastAPI:
    """FastAPI app configured with the test settings."""
    from app.main import create_app

    return create_app(settings)


@pytest.fixture
async def client(app: FastAPI) -> httpx.AsyncClient:
    """Async HTTP client (ASGI transport) against the test app."""
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        yield client

"""Conftest for TEMPO backend tests."""
from typing import Any

import pytest
from httpx import ASGIClient, ASGITransport

from fastapi import FastAPI


@pytest.fixture(autouse=True)
def override_settings(monkeypatch: pytest.MonkeyPatch) -> None:
    """Automatically override get_settings for each test with test-friendly values."""
    settings = Any  # placeholder

    def get_test_settings() -> dict[str, Any]:
        return {
            "APP_ENV": "test",
            "DATABASE_URL": "sqlite+async://:memory:",
            "TEST_DATABASE_URL": "sqlite+async://:memory:",
            "REDIS_URL": "redis://localhost:6379/0",
            "JWT_SECRET": "test-secret",
            "PHONE_HASH_PEPPER": "test-pepper",
            "DATA_ENCRYPTION_KEY": "test-key",
            "LOG_LEVEL": "TEST",
        }

    monkeypatch.setattr("app.core.config.get_settings", lambda: get_test_settings())


@pytest.fixture
def client() -> Any:
    """HTTP client using httpx.AsyncClient + ASGITransport.

    The autouse override_settings fixture ensures the app uses test settings.
    """
    app = FastAPI()

    # Include the v1 router so health endpoint is registered
    from app.api.v1.router import router as v1_router
    app.include_router(v1_router)

    transport = ASGITransport(app=app)
    client = ASGIClient(transport=transport)
    yield client
    client.aclose()
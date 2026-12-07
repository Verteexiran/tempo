"""Consent ledger and revocation events tests for P1-08."""

from __future__ import annotations

import httpx
import pytest
import pytest_asyncio
from fastapi import FastAPI
from httpx import AsyncClient

from app.core.config import Settings

pytestmark = pytest.mark.asyncio


@pytest_asyncio.fixture
async def settings() -> Settings:
    from app.core.config import Settings

    return Settings(
        APP_ENV="test",
        DATABASE_URL="postgresql+asyncpg://localhost/test",
        JWT_SECRET="test-secret",
        PHONE_HASH_PEPPER="test-pepper",
        DATA_ENCRYPTION_KEY="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
    )


@pytest_asyncio.fixture
def app(settings: Settings, db_session) -> FastAPI:
    from app.main import create_app

    return create_app(settings)


@pytest_asyncio.fixture
async def client(app: FastAPI, db_session, redis_client) -> AsyncClient:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        yield client


@pytest_asyncio.fixture(autouse=True)
def reset_dispatcher() -> None:
    from app.services.consent_service import dispatcher

    dispatcher._subscribers = {
        "ai_memory_purge": [],
        "family_share_revoke": [],
        "token_scope_refresh": [],
        "cache_invalidate": [],
    }

"""Conftest for TEMPO backend tests.

Provides a real test database (TEST_DATABASE_URL) with ``alembic upgrade head``
run once per session, per-test transactions that are rolled back, and fakeredis
for Redis.
"""

from __future__ import annotations

import asyncio
import os
import subprocess
import sys
from collections.abc import AsyncIterator, Iterator

import asyncpg
import fakeredis.aioredis as fakeredis
import httpx
import pytest
from fastapi import FastAPI
from sqlalchemy import text
from sqlalchemy.engine.url import make_url
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine

# Import tests.support before any app module so force_test_environment() pins
# every database/Redis/env var to test values before app code is imported.
from tests.support import (
    BACKEND_DIR,
    TEST_DATABASE_URL,
    TEST_REDIS_URL,
    assert_test_database,
    force_test_environment,
)

# Force test database/env values before importing any app module so tests can
# never read or touch the dev database.
force_test_environment()

from app.core import config as app_config  # noqa: E402
from app.core.config import Settings  # noqa: E402
from app.core.redis import get_redis  # noqa: E402
from app.db.session import get_db, init_db  # noqa: E402
from app.main import create_app  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def _enforce_test_isolation() -> None:
    """Clear the cached settings and verify every test targets the test database.

    ``get_settings`` caches in a module global (no ``.cache_clear()``), so reset
    it directly. This only affects the test process; production behaviour is
    untouched.
    """
    app_config._settings_cache = None
    settings = app_config.get_settings()
    assert_test_database(settings.DATABASE_URL)
    if settings.TEST_DATABASE_URL:
        assert_test_database(settings.TEST_DATABASE_URL)


@pytest.fixture(scope="session")
def alembic_upgrade_head() -> None:
    """Ensure the test database exists and run ``alembic upgrade head`` once per session."""
    if not TEST_DATABASE_URL:
        pytest.skip("TEST_DATABASE_URL is not configured")
    asyncio.run(_ensure_test_database())
    env = os.environ.copy()
    env["TEMPO_DATABASE_URL"] = TEST_DATABASE_URL
    env["TEMPO_APP_ENV"] = "test"
    env["TEMPO_JWT_SECRET"] = "test-secret-do-not-use-in-production"  # noqa: S105
    env["TEMPO_PHONE_HASH_PEPPER"] = "test-pepper-do-not-use-in-production"
    env["TEMPO_DATA_ENCRYPTION_KEY"] = "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY="
    result = subprocess.run(  # nosec: creates test DB and runs alembic in tests.
        [sys.executable, "-m", "alembic", "upgrade", "head"],
        cwd=str(BACKEND_DIR),
        env=env,
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        raise RuntimeError("alembic upgrade head failed:\n" + result.stdout + result.stderr)


async def _ensure_test_database() -> None:
    """Create the test database if it does not exist (idempotent)."""
    url = make_url(TEST_DATABASE_URL)
    conn = await asyncpg.connect(
        host=url.host,
        port=url.port or 5432,
        user=url.username or "",
        password=url.password or "",
        database="postgres",
    )
    try:
        exists = await conn.fetchval("SELECT 1 FROM pg_database WHERE datname=$1", url.database)
        if not exists:
            database_name = (url.database or "").replace('"', '""')
            await conn.execute(f'CREATE DATABASE "{database_name}"')
    finally:
        await conn.close()


@pytest.fixture
def settings() -> Settings:
    """Test settings pointed at the real test database (production guards skipped)."""
    return Settings(
        APP_ENV="test",
        DATABASE_URL=TEST_DATABASE_URL,
        TEST_DATABASE_URL=TEST_DATABASE_URL,
        REDIS_URL=TEST_REDIS_URL,
        JWT_SECRET="test-secret-do-not-use-in-production",
        PHONE_HASH_PEPPER="test-pepper-do-not-use-in-production",
        DATA_ENCRYPTION_KEY="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
        LOG_LEVEL="INFO",
    )


@pytest.fixture(scope="session", autouse=True)
def _init_db() -> Iterator[None]:
    """Init DB and run alembic head for unit tests."""
    init_db(
        Settings(
            APP_ENV="test",
            DATABASE_URL=TEST_DATABASE_URL,
            TEST_DATABASE_URL=TEST_DATABASE_URL,
            REDIS_URL=TEST_REDIS_URL,
            JWT_SECRET="test-secret-do-not-use-in-production",
            PHONE_HASH_PEPPER="test-pepper-do-not-use-in-production",
            DATA_ENCRYPTION_KEY="MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=",
            LOG_LEVEL="INFO",
        )
    )
    env = os.environ.copy()
    env["TEMPO_DATABASE_URL"] = TEST_DATABASE_URL
    env["TEMPO_APP_ENV"] = "test"
    env["TEMPO_JWT_SECRET"] = "test-secret-do-not-use-in-production"  # noqa: S105
    env["TEMPO_PHONE_HASH_PEPPER"] = "test-pepper-do-not-use-in-production"
    env["TEMPO_DATA_ENCRYPTION_KEY"] = "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY="
    subprocess.run(  # nosec: runs alembic against the test database in tests.
        [sys.executable, "-m", "alembic", "upgrade", "head"],
        cwd=str(BACKEND_DIR),
        env=env,
        capture_output=True,
        text=True,
        check=True,
    )
    try:
        yield
    finally:
        pass


@pytest.fixture
async def db_session(alembic_upgrade_head: None) -> AsyncIterator[AsyncSession]:
    """Yield a SQLAlchemy session inside a transaction rolled back after the test."""
    engine = create_async_engine(TEST_DATABASE_URL, pool_pre_ping=True)
    async with engine.connect() as conn:
        trans = await conn.begin()
        await conn.execute(text("SET TIME ZONE 'UTC'"))
        session = AsyncSession(bind=conn, expire_on_commit=False)
        try:
            yield session
        finally:
            await session.close()
            await trans.rollback()
            await conn.close()
    await engine.dispose()


@pytest.fixture
async def redis_client() -> AsyncIterator[fakeredis.FakeRedis]:
    """Yield a fakeredis client (no real Redis needed for endpoint tests)."""
    client = fakeredis.FakeRedis(decode_responses=True)
    try:
        yield client
    finally:
        await client.aclose()


@pytest.fixture
async def app(
    settings: Settings,
    db_session: AsyncSession,
    redis_client: fakeredis.FakeRedis,
) -> FastAPI:
    """FastAPI app with DB/Redis overridden to test doubles."""
    app = create_app(settings)

    async def override_get_db() -> AsyncIterator[AsyncSession]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_redis] = lambda: redis_client
    try:
        yield app
    finally:
        app.dependency_overrides.clear()


@pytest.fixture
async def client(app: FastAPI) -> AsyncIterator[httpx.AsyncClient]:
    """Async HTTP client (ASGI transport) against the test app."""
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        yield client

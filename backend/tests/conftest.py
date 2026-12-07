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
from collections.abc import AsyncIterator
from pathlib import Path

import asyncpg
import fakeredis.aioredis as fakeredis
import httpx
import pytest
from fastapi import FastAPI
from sqlalchemy import text
from sqlalchemy.engine.url import make_url
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine

from app.core.config import Settings
from app.core.redis import get_redis
from app.db.session import get_db
from app.main import create_app

BACKEND_DIR = Path(__file__).resolve().parents[1]


def _read_env_file() -> dict[str, str]:
    """Parse the repository-root .env (gitignored, real credentials)."""
    env_path = BACKEND_DIR.parents[0] / ".env"
    values: dict[str, str] = {}
    if env_path.exists():
        for raw in env_path.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, _, value = line.partition("=")
            values[key.strip()] = value.strip().strip('"').strip("'")
    return values


_ROOT_ENV = _read_env_file()

TEST_DATABASE_URL = (
    _ROOT_ENV.get("TEST_DATABASE_URL") or os.environ.get("TEMPO_TEST_DATABASE_URL") or ""
)
TEST_REDIS_URL = (
    _ROOT_ENV.get("REDIS_URL") or os.environ.get("TEMPO_REDIS_URL") or "redis://localhost:6379/0"
)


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

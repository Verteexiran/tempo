"""Shared constants for the test suite.

Single source of truth: import these from `tests.support`, never from `tests.conftest`.
"""

from __future__ import annotations

import os
from pathlib import Path

from sqlalchemy.engine.url import make_url

BACKEND_DIR: Path = Path(__file__).resolve().parents[1]
REPO_ROOT: Path = BACKEND_DIR.parent


def _read_root_env() -> dict[str, str]:
    """Read KEY=VALUE pairs from the repository-root .env (local development only)."""
    values: dict[str, str] = {}
    env_file = REPO_ROOT / ".env"
    if not env_file.is_file():
        return values
    for raw in env_file.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        values[key.strip()] = value.strip().strip('"')
    return values


_ROOT_ENV: dict[str, str] = _read_root_env()


def _setting(name: str, default: str) -> str:
    """Environment variable first, then the root .env, then the default."""
    return os.environ.get(name) or _ROOT_ENV.get(name) or default


TEST_DATABASE_URL: str = _setting(
    "TEST_DATABASE_URL",
    "postgresql+asyncpg://tempo:tempo@localhost:5432/tempo_test",
)
TEST_REDIS_URL: str = _setting("TEST_REDIS_URL", _setting("REDIS_URL", "redis://localhost:6379/0"))

# Database / Redis env variable names read by `app.core.config.Settings`.
# `env_prefix="TEMPO_"` means each is also read as `TEMPO_<NAME>`.
DATABASE_ENV_VARS: tuple[str, ...] = (
    "DATABASE_URL",
    "TEST_DATABASE_URL",
    "TEMPO_DATABASE_URL",
    "TEMPO_TEST_DATABASE_URL",
)
REDIS_ENV_VARS: tuple[str, ...] = ("REDIS_URL", "TEMPO_REDIS_URL")
APP_ENV_VARS: tuple[str, ...] = ("APP_ENV", "TEMPO_APP_ENV")

# Test-only dummy secrets required by Settings (never used in production).
# These mirror the dummy values already used across the test suite.
_TEST_JWT_SECRET = "test-secret-do-not-use-in-production"  # noqa: S105
_TEST_PHONE_HASH_PEPPER = "test-pepper-do-not-use-in-production"
_TEST_DATA_ENCRYPTION_KEY = "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY="


def assert_test_database(url: str) -> None:
    """Raise ``RuntimeError`` unless ``url`` targets a database named ``*_test``.

    Tests must never read or touch the dev database. This is the single guard
    used by conftest, the migration tests and the isolation tests.
    """
    parsed = make_url(url)
    database = parsed.database
    if not isinstance(database, str) or not database.endswith("_test"):
        raise RuntimeError(f"Refusing to use a non-test database: {url!r}")


def force_test_environment() -> None:
    """Point every database/Redis/env var at the test database/URL.

    Called at the very top of ``tests/conftest.py`` before any ``app.*`` import
    so tests can never read or touch the dev database. Production behaviour is
    untouched; this only affects the test process environment.
    """
    assert_test_database(TEST_DATABASE_URL)

    for name in DATABASE_ENV_VARS:
        os.environ[name] = TEST_DATABASE_URL
    for name in REDIS_ENV_VARS:
        os.environ[name] = TEST_REDIS_URL
    for name in APP_ENV_VARS:
        os.environ[name] = "test"

    os.environ["TEMPO_JWT_SECRET"] = _TEST_JWT_SECRET
    os.environ["TEMPO_PHONE_HASH_PEPPER"] = _TEST_PHONE_HASH_PEPPER
    os.environ["TEMPO_DATA_ENCRYPTION_KEY"] = _TEST_DATA_ENCRYPTION_KEY

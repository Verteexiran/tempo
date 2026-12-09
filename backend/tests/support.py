"""Shared constants for the test suite.

Single source of truth: import these from `tests.support`, never from `tests.conftest`.
"""

from __future__ import annotations

import os
from pathlib import Path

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

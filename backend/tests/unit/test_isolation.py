"""Test database/Redis isolation: tests must never read or touch the dev database."""

from __future__ import annotations

import os

import pytest

from app.core.config import get_settings
from tests.support import (
    TEST_DATABASE_URL,
    TEST_REDIS_URL,
    assert_test_database,
    force_test_environment,
)


def test_settings_database_url_is_test_database() -> None:
    """Settings DATABASE_URL must equal TEST_DATABASE_URL and end with _test."""
    settings = get_settings()
    assert settings.DATABASE_URL == TEST_DATABASE_URL
    assert settings.DATABASE_URL.endswith("_test")


def test_settings_redis_url_is_test_redis() -> None:
    """Settings REDIS_URL must equal TEST_REDIS_URL."""
    settings = get_settings()
    assert settings.REDIS_URL == TEST_REDIS_URL


def test_assert_test_database_accepts_test_and_rejects_dev() -> None:
    """assert_test_database passes for *_test and raises for non-test names."""
    assert_test_database("postgresql+asyncpg://u:p@localhost/tempo_test")
    with pytest.raises(RuntimeError):
        assert_test_database("postgresql+asyncpg://u:p@localhost/tempo")
    with pytest.raises(RuntimeError):
        assert_test_database("postgresql+asyncpg://u:p@localhost/tempo_dev")


def test_force_test_environment_points_database_url_at_test(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """force_test_environment() rewrites a dev DATABASE_URL to the test database."""
    monkeypatch.setenv("DATABASE_URL", "postgresql+asyncpg://u:p@localhost/tempo")
    assert os.environ["DATABASE_URL"].endswith("/tempo")
    force_test_environment()
    assert os.environ["DATABASE_URL"] == TEST_DATABASE_URL
    assert os.environ["DATABASE_URL"].endswith("_test")
    assert os.environ["TEMPO_DATABASE_URL"] == TEST_DATABASE_URL
    assert os.environ["TEMPO_TEST_DATABASE_URL"] == TEST_DATABASE_URL
    assert os.environ["REDIS_URL"] == TEST_REDIS_URL
    assert os.environ["TEMPO_REDIS_URL"] == TEST_REDIS_URL
    assert os.environ["APP_ENV"] == "test"
    assert os.environ["TEMPO_APP_ENV"] == "test"

from __future__ import annotations

import asyncio
import os
import sys

import pytest
from alembic.autogenerate import compare_metadata
from alembic.migration import MigrationContext
from sqlalchemy.ext.asyncio import create_async_engine

from app.core.config import get_settings
from app.db.base import Base
from tests.support import BACKEND_DIR, TEST_DATABASE_URL, assert_test_database


@pytest.mark.asyncio
async def test_migration_upgrade_downgrade_upgrade_has_no_drift(
    alembic_upgrade_head: None,
) -> None:
    if not TEST_DATABASE_URL:
        pytest.skip("TEST_DATABASE_URL is not configured")

    # Guard: refuse to run alembic unless the URL alembic actually uses
    # (resolved from Settings, same as alembic/env.py:get_url()) targets a
    # test database. Never run downgrade if the guard fails.
    alembic_url = get_settings().DATABASE_URL
    assert_test_database(alembic_url)
    assert_test_database(TEST_DATABASE_URL)

    env = os.environ.copy()
    env["TEMPO_DATABASE_URL"] = TEST_DATABASE_URL
    env["TEMPO_TEST_DATABASE_URL"] = TEST_DATABASE_URL
    env["TEMPO_APP_ENV"] = "test"
    env["TEMPO_JWT_SECRET"] = "test-secret-do-not-use-in-production"  # noqa: S105
    env["TEMPO_PHONE_HASH_PEPPER"] = "test-pepper-do-not-use-in-production"
    env["TEMPO_DATA_ENCRYPTION_KEY"] = "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY="

    for command in (
        ["upgrade", "head"],
        ["downgrade", "base"],
        ["upgrade", "head"],
    ):
        process = await asyncio.create_subprocess_exec(  # nosec: test-only Alembic commands
            sys.executable,
            "-m",
            "alembic",
            *command,
            cwd=str(BACKEND_DIR),
            env=env,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await process.communicate()
        assert process.returncode == 0, stdout.decode(errors="replace") + stderr.decode(
            errors="replace"
        )

    engine = create_async_engine(TEST_DATABASE_URL, pool_pre_ping=True)
    try:
        async with engine.connect() as connection:

            def compare(sync_connection: object) -> list[object]:
                context = MigrationContext.configure(sync_connection)
                return compare_metadata(context, Base.metadata)

            diff = await connection.run_sync(compare)
            assert diff == []
    finally:
        await engine.dispose()

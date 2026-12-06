from __future__ import annotations

import pytest
from sqlalchemy import text

from app.core.config import Settings
from app.db.session import get_session_maker, init_db


@pytest.mark.asyncio
async def test_session_commit_and_rollback(settings: Settings) -> None:
    """Commit persists; rollback discards (one session, temp table)."""
    init_db(settings)
    session_maker = get_session_maker()

    session = session_maker()
    try:
        await session.execute(text("CREATE TEMP TABLE scratch (id int)"))
        await session.execute(text("INSERT INTO scratch VALUES (1)"))
        await session.commit()
        result = await session.execute(text("SELECT id FROM scratch"))
        assert result.scalar() == 1

        await session.execute(text("INSERT INTO scratch VALUES (2)"))
        await session.rollback()
        result = await session.execute(text("SELECT id FROM scratch"))
        assert result.scalars().all() == [1]
    finally:
        await session.close()

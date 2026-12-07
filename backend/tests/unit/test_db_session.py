from __future__ import annotations

import pytest

import app.db.session as db_module
from app.db.session import get_db


class _SessionStub:
    def __init__(self) -> None:
        self.commits = 0
        self.rollbacks = 0
        self.closes = 0

    async def commit(self) -> None:
        self.commits += 1

    async def rollback(self) -> None:
        self.rollbacks += 1

    async def close(self) -> None:
        self.closes += 1


@pytest.mark.asyncio
async def test_get_db_commits_success_and_rolls_back_failure(monkeypatch) -> None:
    success_session = _SessionStub()
    monkeypatch.setattr(db_module, "get_session_maker", lambda: lambda: success_session)
    success = get_db()
    assert await anext(success) is success_session
    with pytest.raises(StopAsyncIteration):
        await anext(success)
    assert (success_session.commits, success_session.rollbacks, success_session.closes) == (
        1,
        0,
        1,
    )

    failed_session = _SessionStub()
    monkeypatch.setattr(db_module, "get_session_maker", lambda: lambda: failed_session)
    failed = get_db()
    assert await anext(failed) is failed_session
    with pytest.raises(RuntimeError, match="request failed"):
        await failed.athrow(RuntimeError("request failed"))
    assert (failed_session.commits, failed_session.rollbacks, failed_session.closes) == (
        0,
        1,
        1,
    )

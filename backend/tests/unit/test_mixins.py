from __future__ import annotations

from datetime import UTC, datetime

import pytest
from sqlalchemy import select
from sqlalchemy.orm import DeclarativeBase

from app.db.mixins import SoftDeleteMixin, TimestampMixin, UUIDPrimaryKeyMixin


class _ScratchBase(DeclarativeBase):
    pass


class _ScratchModel(UUIDPrimaryKeyMixin, TimestampMixin, SoftDeleteMixin, _ScratchBase):
    __tablename__ = "tempo_scratch_mixin_test"


@pytest.mark.asyncio
async def test_mixins_timestamps_utc_aware(db_session) -> None:
    connection = await db_session.connection()
    await connection.run_sync(_ScratchBase.metadata.create_all)
    instance = _ScratchModel()
    db_session.add(instance)
    await db_session.flush()

    row = await db_session.scalar(select(_ScratchModel))
    assert row is not None
    assert row.id is not None
    assert row.created_at.tzinfo is not None
    assert row.created_at.utcoffset() is not None
    assert row.updated_at.tzinfo is not None
    assert row.updated_at.utcoffset() is not None
    assert row.deleted_at is None

    first_updated = row.updated_at
    row.deleted_at = datetime.now(UTC)
    await db_session.flush()
    await db_session.refresh(row)
    assert row.deleted_at is not None
    assert row.deleted_at.tzinfo is not None
    assert row.updated_at >= first_updated

    await connection.run_sync(_ScratchBase.metadata.drop_all)

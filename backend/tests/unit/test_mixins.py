from __future__ import annotations

from datetime import UTC, datetime

import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import Base
from app.db.mixins import SoftDeleteMixin, TimestampMixin, UUIDPrimaryKeyMixin
from app.db.session import get_engine, get_session_maker, init_db


class _ScratchModel(UUIDPrimaryKeyMixin, TimestampMixin, SoftDeleteMixin, Base):
    __tablename__ = "tempo_scratch_mixin_test"


@pytest.mark.asyncio
async def test_mixins_timestamps_utc_aware(settings) -> None:
    """UTC-aware timestamps; updated_at refreshes on update; deleted_at nullable."""
    init_db(settings)
    engine = get_engine()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    try:
        session_maker = get_session_maker()
        session: AsyncSession = session_maker()
        try:
            instance = _ScratchModel()
            session.add(instance)
            await session.commit()
            assert instance.id is not None
            assert instance.deleted_at is None

            result = await session.execute(select(_ScratchModel))
            row = result.scalar_one()
            assert row.created_at.tzinfo is not None
            assert row.updated_at.tzinfo is not None
            assert row.deleted_at is None

            first_updated = row.updated_at
            row.deleted_at = datetime.now(UTC)
            await session.commit()

            result = await session.execute(select(_ScratchModel))
            row = result.scalar_one()
            assert row.deleted_at is not None
            assert row.deleted_at.tzinfo is not None
            assert row.updated_at.tzinfo is not None
            assert row.updated_at >= first_updated
        finally:
            await session.close()
    finally:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()

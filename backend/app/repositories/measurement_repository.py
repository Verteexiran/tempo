from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.measurement import Measurement
from app.repositories.mixins import OwnedResourceRepositoryMixin


class MeasurementRepository(OwnedResourceRepositoryMixin):
    """Data-access operations for measurements."""

    @staticmethod
    async def get_by_dedupe_key(
        session: AsyncSession, user_id: uuid.UUID, key: str
    ) -> Measurement | None:
        result = await session.execute(
            select(Measurement).where(
                Measurement.user_id == user_id,
                Measurement.dedupe_key == key,
            )
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def get_conflicts(
        session: AsyncSession,
        *,
        user_id: uuid.UUID,
        metric_type: str,
        observed_at: datetime,
    ) -> list[Measurement]:
        result = await session.execute(
            select(Measurement)
            .where(
                Measurement.user_id == user_id,
                Measurement.metric_type == metric_type,
                Measurement.observed_at == observed_at,
                Measurement.deleted_at.is_(None),
            )
            .order_by(Measurement.created_at, Measurement.id)
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_owned(
        session: AsyncSession, measurement_id: uuid.UUID, user_id: uuid.UUID
    ) -> Measurement | None:
        result = await session.execute(
            select(Measurement).where(
                Measurement.id == measurement_id,
                Measurement.user_id == user_id,
                Measurement.deleted_at.is_(None),
            )
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def list_page(
        session: AsyncSession,
        *,
        user_id: uuid.UUID,
        limit: int,
        metric_type: str | None = None,
        source_type: str | None = None,
        from_at: datetime | None = None,
        to_at: datetime | None = None,
        cursor: tuple[datetime, uuid.UUID] | None = None,
    ) -> tuple[list[Measurement], bool]:
        stmt = select(Measurement).where(
            Measurement.user_id == user_id,
            Measurement.deleted_at.is_(None),
        )
        if metric_type is not None:
            stmt = stmt.where(Measurement.metric_type == metric_type)
        if source_type is not None:
            stmt = stmt.where(Measurement.source_type == source_type)
        if from_at is not None:
            stmt = stmt.where(Measurement.observed_at >= from_at)
        if to_at is not None:
            stmt = stmt.where(Measurement.observed_at <= to_at)
        if cursor is not None:
            observed_at, measurement_id = cursor
            stmt = stmt.where(
                (Measurement.observed_at < observed_at)
                | ((Measurement.observed_at == observed_at) & (Measurement.id < measurement_id))
            )

        result = await session.execute(
            stmt.order_by(Measurement.observed_at.desc(), Measurement.id.desc()).limit(limit + 1)
        )
        rows = list(result.scalars().all())
        has_more = len(rows) > limit
        return rows[:limit], has_more

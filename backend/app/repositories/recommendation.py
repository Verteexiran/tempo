from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.recommendation import Recommendation, RecommendationStatus


class RecommendationRepository:
    """Repository for recommendation get/transition operations."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_by_id(self, recommendation_id: uuid.UUID) -> Recommendation | None:
        """Get a recommendation by ID."""
        result = await self._session.execute(
            select(Recommendation).where(Recommendation.id == recommendation_id)
        )
        return result.scalar_one_or_none()

    async def list_by_user(
        self,
        user_id: uuid.UUID,
        *,
        status: str | None = None,
        cursor: uuid.UUID | None = None,
        limit: int = 50,
    ) -> tuple[list[Recommendation], bool]:
        """List recommendations for a user with optional status filter.

        Returns (recommendations, has_more) tuple for cursor pagination.
        """
        query = select(Recommendation).where(Recommendation.user_id == user_id)

        if status is not None:
            query = query.where(Recommendation.status == status)

        if cursor is not None:
            query = query.where(Recommendation.id < cursor)

        query = query.order_by(Recommendation.id.desc()).limit(limit + 1)

        result = await self._session.execute(query)
        recommendations = list(result.scalars().all())

        has_more = len(recommendations) > limit
        if has_more:
            recommendations = recommendations[:limit]

        return recommendations, has_more

    async def transition(
        self,
        recommendation_id: uuid.UUID,
        *,
        status: str,
        reason: str | None = None,
        remind_at: datetime | None = None,
        user_id: uuid.UUID,
    ) -> Recommendation | None:
        """Transition a recommendation's state.

        Valid transitions:
        - active -> done
        - active -> deferred (with optional remind_at)
        - active -> dismissed (with optional reason)

        Returns the updated recommendation or None if not found/owned.
        """
        rec = await self.get_by_id(recommendation_id)
        if rec is None or rec.user_id != user_id:
            return None

        # Validate transition
        if rec.status == RecommendationStatus.done:
            # Already done, no-op
            return rec
        if rec.status == RecommendationStatus.dismissed:
            # Already dismissed, no-op
            return rec

        if status not in {
            RecommendationStatus.done,
            RecommendationStatus.deferred,
            RecommendationStatus.dismissed,
        }:
            return None

        rec.status = RecommendationStatus(status)
        if reason is not None:
            rec.reason = reason
        if status == RecommendationStatus.deferred and remind_at is not None:
            rec.remind_at = remind_at
        elif rec.remind_at is not None and status != RecommendationStatus.deferred:
            # Clear remind_at if not deferring
            rec.remind_at = None

        await self._session.flush()
        return rec

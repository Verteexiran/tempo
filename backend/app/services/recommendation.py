from __future__ import annotations

import uuid
from datetime import datetime

from structlog import get_logger

from app.core.errors import NotFoundError
from app.db.session import async_session_factory
from app.repositories.recommendation import RecommendationRepository
from app.schemas.recommendation import RecommendationGet, RecommendationListItem

logger = get_logger(__name__)


class RecommendationService:
    async def list_for_user(
        self,
        user_id: uuid.UUID,
        *,
        status: str | None = None,
        cursor: uuid.UUID | None = None,
        limit: int = 50,
    ) -> dict[str, object]:
        async with async_session_factory() as session:
            repo = RecommendationRepository(session)
            recommendations, has_more = await repo.list_by_user(
                user_id,
                status=status,
                cursor=cursor,
                limit=limit,
            )
            items = [
                RecommendationListItem(
                    id=str(r.id),
                    type=r.type,
                    title=r.title,
                    status=r.status,
                    created_at=r.created_at.isoformat(),
                )
                for r in recommendations
            ]
            next_cursor = None
            if has_more and recommendations:
                next_cursor = str(recommendations[0].id)
            return {"items": items, "next_cursor": next_cursor}

    async def get_by_id(
        self, recommendation_id: uuid.UUID, user_id: uuid.UUID
    ) -> RecommendationGet:
        async with async_session_factory() as session:
            repo = RecommendationRepository(session)
            rec = await repo.get_by_id(recommendation_id)
            if rec is None or rec.user_id != user_id:
                raise NotFoundError("recommendation")
            return RecommendationGet(
                id=str(rec.id),
                user_id=str(rec.user_id),
                type=rec.type,
                title=rec.title,
                reason=rec.reason,
                status=rec.status,
                remind_at=rec.remind_at.isoformat() if rec.remind_at else None,
                created_at=rec.created_at.isoformat(),
            )

    async def transition(
        self,
        recommendation_id: uuid.UUID,
        *,
        status: str,
        reason: str | None = None,
        remind_at: str | None = None,
        user_id: uuid.UUID,
    ) -> RecommendationGet:
        async with async_session_factory() as session:
            repo = RecommendationRepository(session)
            rec = await repo.transition(
                recommendation_id,
                status=status,
                reason=reason,
                remind_at=None if remind_at is None else datetime.fromisoformat(remind_at),
                user_id=user_id,
            )
            if rec is None:
                raise NotFoundError("recommendation")
            return RecommendationGet(
                id=str(rec.id),
                user_id=str(rec.user_id),
                type=rec.type,
                title=rec.title,
                reason=rec.reason,
                status=rec.status,
                remind_at=rec.remind_at.isoformat() if rec.remind_at else None,
                created_at=rec.created_at.isoformat(),
            )

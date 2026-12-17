from __future__ import annotations

import uuid
from typing import Annotated, cast

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_active_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.recommendation import RecommendationGet, RecommendationListItem
from app.services.recommendation import RecommendationService

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.get(
    "",
    response_model=list[RecommendationListItem],
    summary="List recommendations for the current user",
    responses={401: {"description": "Unauthorized"}, 403: {"description": "Consent required"}},
)
async def list_recommendations(
    current_user: Annotated[User, Depends(require_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
    status: str | None = Query(default=None, description="Filter by status"),
    cursor: str | None = Query(default=None, description="Cursor for pagination"),
    limit: int = Query(default=50, ge=1, le=100),
) -> list[RecommendationListItem]:
    """List recommendations for the current user."""
    service = RecommendationService()
    cursor_uuid = uuid.UUID(cursor) if cursor else None
    result = await service.list_for_user(
        current_user.id,
        status=status,
        cursor=cursor_uuid,
        limit=limit,
    )
    return cast(list[RecommendationListItem], result["items"])


@router.get(
    "/{recommendation_id}",
    response_model=RecommendationGet,
    summary="Get a recommendation by ID",
    responses={
        401: {"description": "Unauthorized"},
        403: {"description": "Consent required or not owned"},
        404: {"description": "Recommendation not found"},
    },
)
async def get_recommendation(
    recommendation_id: str,
    current_user: Annotated[User, Depends(require_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> RecommendationGet:
    """Get a recommendation by its ID."""
    try:
        rid = uuid.UUID(recommendation_id)
    except ValueError:
        from fastapi import HTTPException

        raise HTTPException(status_code=400, detail="Invalid recommendation ID") from None

    service = RecommendationService()
    return await service.get_by_id(rid, current_user.id)


@router.post(
    "/{recommendation_id}/transition",
    response_model=RecommendationGet,
    status_code=status.HTTP_200_OK,
    summary="Transition a recommendation state (done/deferred/dismissed)",
    responses={
        400: {"description": "Invalid transition or parameters"},
        401: {"description": "Unauthorized"},
        403: {"description": "Consent required or not owned"},
        404: {"description": "Recommendation not found"},
    },
)
async def transition_recommendation(
    recommendation_id: str,
    payload: dict[str, object],
    current_user: Annotated[User, Depends(require_active_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> RecommendationGet:
    """Transition a recommendation's state.

    Valid actions:
    - done: mark as completed
    - defer: defer with optional remind_at
    - dismiss: dismiss with optional reason
    """
    try:
        rid = uuid.UUID(recommendation_id)
    except ValueError:
        from fastapi import HTTPException

        raise HTTPException(status_code=400, detail="Invalid recommendation ID") from None

    service = RecommendationService()
    status = cast(str, payload.get("status"))
    reason = cast(str | None, payload.get("reason"))
    remind_at = cast(str | None, payload.get("remind_at"))

    if status not in ("done", "deferred", "dismissed"):
        from fastapi import HTTPException

        raise HTTPException(status_code=400, detail="Invalid status value") from None

    result = await service.transition(
        recommendation_id=rid,
        status=status,
        reason=reason if status == "dismissed" else None,
        remind_at=remind_at,
        user_id=current_user.id,
    )
    return result

from __future__ import annotations

from pydantic import Field

from app.schemas.base import TempoBaseModel


class RecommendationTransition(TempoBaseModel):
    """Input for transitioning a recommendation state."""

    status: str = Field(..., description="One of: done, deferred, dismissed")
    reason: str | None = Field(
        default=None,
        max_length=510,
        description="Optional reason for dismiss/defer",
    )
    remind_at: str | None = Field(
        default=None,
        description="ISO datetime for defer reminder (required when status=deferred)",
    )


class RecommendationGet(TempoBaseModel):
    """Output schema for a recommendation."""

    id: str
    user_id: str
    type: str
    title: str
    reason: str | None = None
    status: str
    remind_at: str | None = None
    created_at: str


class RecommendationListItem(TempoBaseModel):
    """Summary item for recommendation lists."""

    id: str
    type: str
    title: str
    status: str
    created_at: str

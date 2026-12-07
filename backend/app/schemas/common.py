from __future__ import annotations

from enum import StrEnum

from pydantic import BaseModel, Field, field_validator


class AsyncStatus(StrEnum):
    """Status vocabulary for asynchronous operations.

    Missing data is NOT zero. Stale data is NOT fresh.
    """

    pending = "pending"
    processing = "processing"
    succeeded = "succeeded"
    failed = "failed"
    retryable = "retryable"
    cancelled = "cancelled"
    partial = "partial"


class Page[T](BaseModel):
    """Cursor-based pagination envelope.

    ``items`` holds the current page; ``next_cursor`` is opaque and may be
    passed back as the ``cursor`` parameter to fetch the following page.
    """

    items: list[T] = Field(default_factory=list)
    next_cursor: str | None = None


class PageParams(BaseModel):
    """Parameters for cursor-paginated list endpoints."""

    limit: int = Field(default=20, ge=1, le=100)
    cursor: str | None = None

    @field_validator("limit")
    @classmethod
    def _limit_in_range(cls, value: int) -> int:
        if value < 1 or value > 100:
            raise ValueError("limit must be between 1 and 100")
        return value


class OperationResult(BaseModel):
    """DTO for asynchronous operation outcomes.

    ``status`` uses the :class:`AsyncStatus` vocabulary. When ``status`` is
    ``retryable`` or ``failed``, ``retry_after_seconds`` / ``error_code`` may
    carry additional information.
    """

    status: AsyncStatus
    operation_id: str
    retry_after_seconds: int | None = None
    error_code: str | None = None

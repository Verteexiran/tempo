from __future__ import annotations

from app.schemas.base import TempoBaseModel


class NotificationCreate(TempoBaseModel):
    """Input for creating a notification (internal use)."""

    user_id: str
    category: str
    type: str
    title: str
    preview: str | None = None
    notification_id: str
    is_read: bool = False


class NotificationResponse(TempoBaseModel):
    """Output schema for a notification."""

    id: str
    user_id: str
    category: str
    type: str
    title: str
    preview: str | None = None
    notification_id: str
    is_read: bool
    opened_at: str | None = None
    acknowledged_at: str | None = None
    resolved_at: str | None = None
    source_id: str | None = None
    created_at: str
    received_at: str


class NotificationListItem(TempoBaseModel):
    """Summary item for notification list endpoints."""

    id: str
    notification_id: str
    category: str
    type: str
    title: str
    preview: str | None = None
    is_read: bool
    opened_at: str | None = None
    acknowledged_at: str | None = None

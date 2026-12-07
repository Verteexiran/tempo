from __future__ import annotations

from typing import Any

from pydantic import Field

from app.schemas.base import TempoBaseModel


class ConsentDocumentResponse(TempoBaseModel):
    """Consent document metadata response."""

    type: str = Field(..., description="Consent type")
    version: int = Field(..., description="Document version")
    locale: str = Field("fa", description="Locale code")
    content_hash: str = Field(..., description="Hash of the consent content")
    effective_from: str = Field(..., description="When the document became effective (ISO format)")
    is_placeholder: bool = Field(False, description="Whether this is a placeholder document")


class ConsentStateEntry(TempoBaseModel):
    """Single consent type state entry."""

    decision: str = Field(..., description="granted or revoked")
    document_version: int = Field(..., description="Current document version")
    purpose: str = Field(..., description="Consent purpose")
    scope: dict[str, Any] = Field(default_factory=dict, description="Consent scope")
    source_screen_id: str = Field(..., description="Screen ID where consent was granted")


class ConsentStateResponse(TempoBaseModel):
    """Current consent state for a user."""

    state: dict[str, ConsentStateEntry] = Field(..., description="Consent state per type")
    documents: list[ConsentDocumentResponse] = Field(default_factory=list)


class ConsentBatchRequest(TempoBaseModel):
    """Batch consent update request."""

    decisions: dict[str, dict[str, object]] = Field(
        ..., description="Mapping of consent_type -> {decision, document_version, purpose, scope}"
    )
    source_screen_id: str = Field(..., description="Screen ID initiating the batch update")


class ConsentBatchResponse(TempoBaseModel):
    """Batch consent update response."""

    results: dict[str, str] = Field(..., description="Per-type result: created/skipped/updated")

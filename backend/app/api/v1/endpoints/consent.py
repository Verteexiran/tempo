from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy import select

from app.api.deps import require_active_user
from app.core.errors import ValidationFailedError
from app.core.idempotency import verify_idempotency_key
from app.db.session import async_session_factory
from app.models.consent import ConsentDocument, ConsentType
from app.models.user import User
from app.schemas.consent import (
    ConsentBatchRequest,
    ConsentBatchResponse,
    ConsentDocumentResponse,
    ConsentStateEntry,
    ConsentStateResponse,
)
from app.services.consent_service import ConsentService

router = APIRouter(
    prefix="/consents",
    tags=["consents"],
    responses={401: {"description": "Unauthorized"}},
)


@router.get("", response_model=ConsentStateResponse)
async def get_consents(
    current_user: Annotated[User, Depends(require_active_user)],
) -> ConsentStateResponse:
    state = await ConsentService.get_state(current_user.id)
    async with async_session_factory() as session:
        result = await session.execute(
            select(ConsentDocument).order_by(ConsentDocument.type, ConsentDocument.version)
        )
        documents = list(result.scalars().all())
    entries = {
        consent_type.value: ConsentStateEntry(
            decision=entry["decision"],
            document_version=entry["document_version"],
            purpose=entry["purpose"],
            scope=entry["scope"],
            source_screen_id=entry["source_screen_id"],
        )
        for consent_type, entry in state.items()
    }
    document_entries = [
        ConsentDocumentResponse(
            type=document.type.value,
            version=document.version,
            locale=document.locale,
            content_hash=document.content_hash,
            effective_from=document.effective_from.isoformat(),
            is_placeholder=document.is_placeholder,
        )
        for document in documents
    ]
    return ConsentStateResponse(state=entries, documents=document_entries)


@router.put("", response_model=ConsentBatchResponse)
async def batch_update_consents(
    payload: ConsentBatchRequest,
    idempotency_key: Annotated[str | None, Depends(verify_idempotency_key)],
    current_user: Annotated[User, Depends(require_active_user)],
) -> ConsentBatchResponse:
    del idempotency_key
    try:
        results = await ConsentService.record_batch(
            current_user.id, payload.decisions, payload.source_screen_id
        )
    except ValueError as exc:
        raise ValidationFailedError(detail=str(exc)) from exc
    return ConsentBatchResponse(results=results)


@router.post("/{consent_type}/revoke", status_code=status.HTTP_202_ACCEPTED)
async def revoke_consent(
    consent_type: str,
    current_user: Annotated[User, Depends(require_active_user)],
) -> None:
    try:
        type_enum = ConsentType(consent_type)
    except ValueError as exc:
        raise ValidationFailedError(detail="Invalid consent type") from exc
    await ConsentService.revoke(current_user.id, type_enum)

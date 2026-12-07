from __future__ import annotations

import uuid
from typing import Annotated, Any

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy import select

from app.core.errors import (
    ForbiddenError,
    RateLimitedError,
    UnauthorizedError,
    ValidationFailedError,
)
from app.db.session import async_session_factory
from app.models.consent import ConsentRecord, ConsentType
from app.models.user import User, UserStatus
from app.services.auth import AuthService
from app.services.token_service import TokenService


def get_auth_service(request: Request) -> AuthService:
    return AuthService(getattr(request.app.state, "settings", None))


async def get_current_session(request: Request) -> dict[str, object]:
    authorization = request.headers.get("Authorization")
    if authorization is None or not authorization.lower().startswith("bearer "):
        raise UnauthorizedError("Missing access token")
    token = authorization.split(None, 1)[1]
    try:
        payload = await TokenService(getattr(request.app.state, "settings", None)).verify_access(
            token
        )
    except UnauthorizedError:
        raise
    user_id = uuid.UUID(payload["sub"])
    async with async_session_factory() as session:
        result = await session.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
    if user is None:
        raise UnauthorizedError("Account unavailable")
    if user.status == UserStatus.locked:
        raise RateLimitedError(retry_after_seconds=300, detail="Account locked")
    if user.status in (UserStatus.deleted, UserStatus.deletion_requested):
        raise ValidationFailedError(detail="Account unavailable", code="account.deleted")
    request.state.user = user
    request.state.user_id = user.id
    request.state.sid = uuid.UUID(payload["sid"])
    return {"user": user, "token_payload": payload}


async def get_current_user(
    session: Annotated[dict[str, object], Depends(get_current_session)],
) -> User:
    user = session["user"]
    if not isinstance(user, User):
        raise UnauthorizedError("Account unavailable")
    return user


async def require_active_user(
    current_user: Annotated[User, Depends(get_current_user)],
) -> User:
    if current_user.status not in (UserStatus.active, UserStatus.pending_onboarding):
        raise ValidationFailedError(detail="Account unavailable", code="account.deleted")
    if current_user.deleted_at is not None:
        raise ValidationFailedError(detail="Account unavailable", code="account.deleted")
    return current_user


def require_consent(consent_type: ConsentType, *, active_only: bool = False) -> Any:
    async def dependency(
        current_user: Annotated[User, Depends(require_active_user)],
    ) -> User:
        if active_only and current_user.status != UserStatus.active:
            raise ForbiddenError(
                detail="An active account is required",
                code="account.inactive",
            )
        async with async_session_factory() as session:
            result = await session.execute(
                select(ConsentRecord)
                .where(
                    ConsentRecord.user_id == current_user.id,
                    ConsentRecord.consent_type == consent_type,
                )
                .order_by(ConsentRecord.recorded_at.desc())
            )
            record = result.scalars().first()
        if record is None or record.decision != "granted":
            raise ForbiddenError(
                detail="Consent required",
                code="consent.required",
                extra={"missing_consent": consent_type.value},
            )
        return current_user

    return dependency


def require_owner(resource_user_id: uuid.UUID) -> Any:
    async def dependency(
        current_user: Annotated[User, Depends(require_active_user)],
    ) -> User:
        if current_user.id != resource_user_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")
        return current_user

    return dependency

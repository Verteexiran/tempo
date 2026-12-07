from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, status

from app.api.deps import get_auth_service, get_current_session, require_active_user
from app.core.idempotency import verify_idempotency_key
from app.models.user import User
from app.schemas.auth import (
    LogoutResponse,
    OTRequest,
    OTResponse,
    OTVerify,
    OTVerifyResponse,
    SessionInfo,
    SessionsListResponse,
    TokenRefresh,
    TokenRefreshResponse,
)
from app.services.auth import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/otp/request",
    status_code=202,
    response_model=OTResponse,
    responses={
        422: {"description": "Malformed phone number"},
        429: {"description": "Rate limited"},
    },
)
async def otp_request(
    request: Request,
    payload: OTRequest,
    idempotency_key: Annotated[str | None, Depends(verify_idempotency_key)],
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
) -> OTResponse:
    result = await auth_service.request_otp(
        phone=payload.phone,
        client_ip=request.client.host if request.client else "unknown",
        intent=payload.intent,
        idempotency_key=idempotency_key,
    )
    return OTResponse(**result)


@router.post(
    "/otp/verify",
    response_model=OTVerifyResponse,
    responses={401: {"description": "Invalid or expired OTP"}},
)
async def otp_verify(
    payload: OTVerify,
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
) -> OTVerifyResponse:
    result = await auth_service.verify_otp(payload.phone, payload.code, payload.device)
    return OTVerifyResponse(
        access_token=str(result["access_token"]),
        refresh_token=str(result["refresh_token"]),
        expires_in=int(str(result["expires_in"])),
        user=result["user"],  # type: ignore[arg-type]
    )


@router.post("/refresh", response_model=TokenRefreshResponse)
async def token_refresh(
    payload: TokenRefresh,
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
) -> TokenRefreshResponse:
    result = await auth_service.refresh_token(payload.refresh_token, payload.device_id)
    return TokenRefreshResponse(
        access_token=str(result["access_token"]),
        refresh_token=str(result["refresh_token"]),
        expires_in=int(result["expires_in"]),
    )


@router.post(
    "/logout",
    response_model=LogoutResponse,
    responses={401: {"description": "Unauthorized"}},
)
async def logout(
    current_session: Annotated[dict[str, object], Depends(get_current_session)],
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
) -> LogoutResponse:
    user = current_session["user"]
    sid = current_session["token_payload"]
    if not isinstance(user, User) or not isinstance(sid, dict):
        raise HTTPException(status_code=401, detail="Unauthorized")
    await auth_service.logout(uuid.UUID(str(sid["sid"])), user.id)
    return LogoutResponse(detail="Session revoked")


@router.post(
    "/logout-all",
    response_model=LogoutResponse,
    responses={401: {"description": "Unauthorized"}},
)
async def logout_all(
    current_user: Annotated[User, Depends(require_active_user)],
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
) -> LogoutResponse:
    await auth_service.logout_all(current_user.id)
    return LogoutResponse(detail="All sessions revoked")


@router.get(
    "/sessions",
    response_model=SessionsListResponse,
    responses={401: {"description": "Unauthorized"}},
)
async def list_sessions(
    current_user: Annotated[User, Depends(require_active_user)],
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
) -> SessionsListResponse:
    sessions = await auth_service.list_sessions(current_user.id)
    return SessionsListResponse(
        sessions=[
            SessionInfo(
                id=item.id,
                device_id=item.device_id,
                device_name=item.device_name,
                platform="android" if item.platform == "android" else "ios",
                created_at=item.created_at,
                last_used_at=item.last_used_at,
                expires_at=item.expires_at,
                revoked_at=item.revoked_at,
            )
            for item in sessions
        ],
        active_count=sum(item.revoked_at is None for item in sessions),
    )


@router.delete(
    "/sessions/{session_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={401: {"description": "Unauthorized"}},
)
async def revoke_session(
    session_id: uuid.UUID,
    current_user: Annotated[User, Depends(require_active_user)],
    auth_service: Annotated[AuthService, Depends(get_auth_service)],
) -> None:
    if not await auth_service.revoke_session(session_id, current_user.id):
        raise HTTPException(status_code=404, detail="Session not found")

from __future__ import annotations

from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Request
from sqlalchemy import select

from app.api.deps import require_active_user
from app.core.errors import PreconditionFailedError, ValidationFailedError
from app.db.session import async_session_factory
from app.models.baseline import BaselineEntryMethod, HealthBaseline
from app.models.consent import ConsentRecord, ConsentType
from app.models.profile import Profile, ProfileEntryMethod, ProfileSex
from app.models.user import OnboardingState, User, UserStatus
from app.schemas.profile import HealthBaselineUpdate, OnboardingAdvance, ProfileUpdate

router = APIRouter(
    prefix="/profile",
    tags=["profile"],
    responses={401: {"description": "Unauthorized"}},
)
onboarding_router = APIRouter(
    prefix="/onboarding",
    tags=["onboarding"],
    responses={401: {"description": "Unauthorized"}},
)


@router.get("")
async def get_profile(
    current_user: Annotated[User, Depends(require_active_user)],
) -> dict[str, object]:
    async with async_session_factory() as session:
        result = await session.execute(select(Profile).where(Profile.user_id == current_user.id))
        profile = result.scalar_one_or_none()
    if profile is None:
        return {"display_name": None, "birth_date": None, "sex": None}
    return {
        "display_name": profile.display_name,
        "birth_date": profile.birth_date.date().isoformat() if profile.birth_date else None,
        "sex": profile.sex.value if profile.sex else None,
    }


@router.put("")
async def put_profile(
    payload: ProfileUpdate,
    current_user: Annotated[User, Depends(require_active_user)],
) -> dict[str, object]:
    async with async_session_factory() as session, session.begin():
        result = await session.execute(select(Profile).where(Profile.user_id == current_user.id))
        profile = result.scalar_one_or_none()
        if profile is None:
            if payload.display_name is None:
                raise ValidationFailedError(detail="Display name is required")
            profile = Profile(
                user_id=current_user.id,
                display_name=payload.display_name,
                entry_method=ProfileEntryMethod.user_entered,
            )
            session.add(profile)
        if payload.display_name is not None:
            profile.display_name = payload.display_name
        if payload.birth_date is not None:
            profile.birth_date = datetime.combine(payload.birth_date, datetime.min.time())
        if payload.sex is not None:
            profile.sex = ProfileSex(payload.sex)
    return await get_profile(current_user)


@router.get("/baseline")
async def get_baseline(
    current_user: Annotated[User, Depends(require_active_user)],
) -> dict[str, object]:
    async with async_session_factory() as session:
        result = await session.execute(
            select(HealthBaseline).where(HealthBaseline.user_id == current_user.id)
        )
        baseline = result.scalar_one_or_none()
    if baseline is None:
        return {
            "height_cm": None,
            "weight_kg": None,
            "condition_heart": False,
            "condition_sleep": False,
            "condition_diabetes": False,
            "condition_other": None,
        }
    return {
        "height_cm": baseline.height_cm,
        "weight_kg": baseline.weight_kg,
        "condition_heart": baseline.condition_heart,
        "condition_sleep": baseline.condition_sleep,
        "condition_diabetes": baseline.condition_diabetes,
        "condition_other": baseline.condition_other,
    }


@router.put("/baseline")
async def put_baseline(
    request: Request,
    payload: HealthBaselineUpdate,
    current_user: Annotated[User, Depends(require_active_user)],
) -> dict[str, object]:
    settings = request.app.state.settings
    if payload.height_cm is not None and not (
        settings.PROFILE_HEIGHT_MIN_CM <= payload.height_cm <= settings.PROFILE_HEIGHT_MAX_CM
    ):
        raise ValidationFailedError(detail="Height is outside the accepted input range")
    if payload.weight_kg is not None and not (
        settings.PROFILE_WEIGHT_MIN_KG <= payload.weight_kg <= settings.PROFILE_WEIGHT_MAX_KG
    ):
        raise ValidationFailedError(detail="Weight is outside the accepted input range")
    async with async_session_factory() as session, session.begin():
        result = await session.execute(
            select(HealthBaseline).where(HealthBaseline.user_id == current_user.id)
        )
        baseline = result.scalar_one_or_none()
        if baseline is None:
            baseline = HealthBaseline(
                user_id=current_user.id,
                entry_method=BaselineEntryMethod.user_entered,
                recorded_at=datetime.now().astimezone(),
            )
            session.add(baseline)
        for field in (
            "height_cm",
            "weight_kg",
            "condition_heart",
            "condition_sleep",
            "condition_diabetes",
            "condition_other",
        ):
            value = getattr(payload, field)
            if value is not None:
                setattr(baseline, field, value)
        baseline.recorded_at = datetime.now().astimezone()
    return await get_baseline(current_user)


@onboarding_router.get("/state")
async def onboarding_state(
    current_user: Annotated[User, Depends(require_active_user)],
) -> dict[str, str]:
    return {"state": current_user.onboarding_state.value}


@onboarding_router.post("/advance")
async def onboarding_advance(
    payload: OnboardingAdvance,
    current_user: Annotated[User, Depends(require_active_user)],
) -> dict[str, str]:
    order = [
        OnboardingState.not_started,
        OnboardingState.consents,
        OnboardingState.profile,
        OnboardingState.baseline,
        OnboardingState.permissions,
        OnboardingState.devices,
        OnboardingState.readiness,
        OnboardingState.completed,
    ]
    current_index = order.index(current_user.onboarding_state)
    target = OnboardingState(payload.to_state)
    if target not in order or order.index(target) != current_index + 1:
        raise PreconditionFailedError("Illegal onboarding transition")
    async with async_session_factory() as session, session.begin():
        current_user.onboarding_state = target
    return {"state": target.value}


@onboarding_router.post("/complete")
async def onboarding_complete(
    current_user: Annotated[User, Depends(require_active_user)],
) -> dict[str, str]:
    async with async_session_factory() as session:
        result = await session.execute(
            select(ConsentRecord)
            .where(
                ConsentRecord.user_id == current_user.id,
                ConsentRecord.consent_type == ConsentType.account_terms,
            )
            .order_by(ConsentRecord.recorded_at.desc())
            .limit(1)
        )
        terms = result.scalar_one_or_none()
    if terms is None or terms.decision != "granted":
        raise PreconditionFailedError("Account terms must be granted before completion")
    async with async_session_factory() as session, session.begin():
        current_user.onboarding_state = OnboardingState.completed
        current_user.status = UserStatus.active
    return {"state": OnboardingState.completed.value}

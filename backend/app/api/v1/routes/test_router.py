from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import APIRouter, Depends

from app.api.deps import require_active_user, require_consent
from app.models.consent import ConsentType
from app.models.user import User

router = APIRouter(prefix="/test", tags=["test"], include_in_schema=False)


@router.get("/consent-check")
async def consent_check(
    current_user: Annotated[User, Depends(require_consent(ConsentType.health_data))],
) -> dict[str, object]:
    return {"status": "consent_granted", "user": current_user.id}


@router.get("/owner-check/{resource_user_id}")
async def owner_check(
    resource_user_id: uuid.UUID,
    current_user: Annotated[User, Depends(require_active_user)],
) -> dict[str, object]:
    if current_user.id != resource_user_id:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="Resource not found")
    return {"status": "owns_resource", "current_user": current_user.id}

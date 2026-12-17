from fastapi import APIRouter

from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.consent import router as consent_router
from app.api.v1.endpoints.health import router as health_router
from app.api.v1.endpoints.measurements import router as measurements_router
from app.api.v1.endpoints.notification import router as notification_router
from app.api.v1.endpoints.profile import onboarding_router
from app.api.v1.endpoints.profile import router as profile_router
from app.api.v1.endpoints.quick_log import router as quick_log_router
from app.api.v1.endpoints.recommendation import router as recommendation_router

router = APIRouter(prefix="/api/v1", tags=["v1"])

router.include_router(auth_router)
router.include_router(consent_router)
router.include_router(health_router)
router.include_router(notification_router)
router.include_router(recommendation_router)
router.include_router(quick_log_router)
router.include_router(measurements_router)
router.include_router(profile_router)
router.include_router(onboarding_router)

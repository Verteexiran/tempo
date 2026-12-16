"""Model registry imported by Alembic for metadata discovery."""

from app.models.audit import AuditEvent
from app.models.baseline import HealthBaseline
from app.models.consent import ConsentDocument, ConsentEvent, ConsentRecord
from app.models.measurement import Measurement
from app.models.notification import Notification
from app.models.profile import Profile
from app.models.quick_log import QuickLogEntry
from app.models.recommendation import Recommendation
from app.models.user import AuthSession, OnboardingState, User, UserStatus

__all__ = [
    "AuditEvent",
    "AuthSession",
    "ConsentDocument",
    "ConsentEvent",
    "ConsentRecord",
    "HealthBaseline",
    "Measurement",
    "Notification",
    "OnboardingState",
    "Profile",
    "QuickLogEntry",
    "Recommendation",
    "User",
    "UserStatus",
]

from __future__ import annotations

from enum import StrEnum


class Permission(StrEnum):
    """Server-side capability permissions."""

    health_read = "health.read"
    health_write = "health.write"
    devices_manage = "devices.manage"
    ai_retrieve = "ai.retrieve"
    family_share = "family.share"
    export_request = "export.request"
    account_delete = "account.delete"


def consent_policy(user_consents: dict[Permission, bool]) -> dict[Permission, bool]:
    """Map consent state to allowed permissions.

    Args:
        user_consents: Mapping of Permission to granted status.

    Returns:
        Mapping of Permission to whether it is allowed based on consent.
    """
    allowed: dict[Permission, bool] = {}
    for perm, granted in user_consents.items():
        if not granted:
            allowed[perm] = False
        else:
            allowed[perm] = True
    return allowed


def check_permission(
    user_consents: dict[Permission, bool],
    required: Permission,
) -> bool:
    """Check if a permission is allowed based on consent state."""
    policy_result = consent_policy(user_consents)
    return policy_result.get(required, False)

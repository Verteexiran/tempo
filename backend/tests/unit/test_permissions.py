from __future__ import annotations

from app.core.permissions import Permission, check_permission, consent_policy


def test_consent_policy_independent_grant_and_deny() -> None:
    policy = consent_policy(
        {
            Permission.health_read: True,
            Permission.health_write: False,
        }
    )
    assert policy[Permission.health_read] is True
    assert policy[Permission.health_write] is False
    assert check_permission(policy, Permission.health_read) is True
    assert check_permission(policy, Permission.ai_retrieve) is False

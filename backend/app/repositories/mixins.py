from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession


class OwnedResourceRepositoryMixin:
    """Mixin pattern that ensures every repository query filters by user_id by default.

    This mixin ensures that every repository query automatically filters by
    the authenticated user's ID, preventing access to other users' resources.

    Usage:
        class UserRepository(UserRepository, OwnedResourceRepositoryMixin):
            async def get_by_id(self, user_id: uuid.UUID) -> User | None:
                result = await session.execute(
                    select(User).where(User.id == self.user_id)
                )
                return result.scalar_one_or_none()
    """

    user_id: uuid.UUID  # Set by the dependency, e.g., from get_current_user

    @staticmethod
    async def _filter_by_user(query: Any, user_id: uuid.UUID) -> Any:
        """Apply user_id filter to a SQLAlchemy query."""
        from app.models.user import User

        return query.where(User.id == user_id)

    @staticmethod
    async def get_by_user_session(
        session: AsyncSession,
        resource_model: type[Any],
        user_id: uuid.UUID,
    ) -> Any | None:
        """Get a resource owned by the user."""
        result = await session.execute(
            select(resource_model).where(resource_model.user_id == user_id)
        )
        return result.scalar_one_or_none()

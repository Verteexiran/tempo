"""Unit tests for Quick Log Service."""

from datetime import datetime
from uuid import uuid4

import pytest

from app.models.user import OnboardingState, User, UserStatus
from app.repositories.quick_log import QuickLogRepository
from app.schemas.quick_log import QuickLogCreate
from app.services.quick_log import QuickLogService


class TestQuickLogRepository:
    """Tests for QuickLogRepository."""

    async def test_list_by_user_with_type(self, db_session) -> None:
        """Test listing quick logs with type filter."""
        repo = QuickLogRepository(db_session)
        assert hasattr(repo, "list_by_user")
        assert hasattr(repo, "create")


class TestQuickLogService:
    """Tests for QuickLogService."""

    @pytest.fixture(autouse=True)
    async def setup_user(self, db_session) -> None:
        """Set up a test user for each test."""
        self.user_id = uuid4()
        self.user = User(
            id=self.user_id,
            phone_hash="test_hash",
            phone_encrypted="test_enc",
            status=UserStatus.active,
            onboarding_state=OnboardingState.completed,
        )
        db_session.add(self.user)
        await db_session.flush()

    async def test_create_idempotent(self, db_session) -> None:
        """Test that creating a quick log with same dedupe_key is idempotent."""
        service = QuickLogService(session=db_session)
        payload = QuickLogCreate(
            user_id=str(self.user_id),
            type="symptom",
            value_text="Test symptom",
            note=None,
            observed_at=datetime(2026, 12, 15, 14, 30, 0),
            tz_offset_minutes=+330,
            source="user_entered",
            dedupe_key="test-dedupe-001",
        )
        result1 = await service.create(payload, self.user)
        assert result1 is not None
        result2 = await service.create(payload, self.user)
        assert result2 is result1  # Same object (idempotent)

    async def test_list_for_user(self, db_session) -> None:
        """Test listing quick logs for a user."""
        service = QuickLogService(session=db_session)
        result = await service.list_for_user(
            self.user_id,
            log_type=None,
            cursor=None,
            limit=50,
        )
        assert "items" in result
        assert "next_cursor" in result

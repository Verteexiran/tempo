"""Unit tests for Quick Log Service."""

from uuid import uuid4

import pytest

from app.models.quick_log import QuickLogEntry, QuickLogType
from app.repositories.quick_log import QuickLogRepository
from app.services.quick_log import QuickLogService


class TestQuickLogRepository:
    """Tests for QuickLogRepository."""

    async def test_list_by_user_with_type(self):
        """Test listing quick logs with type filter."""
        from app.db.session import async_session_factory

        async with async_session_factory() as session:
            repo = QuickLogRepository(session)
            assert hasattr(repo, "list_by_user")
            assert hasattr(repo, "create")


class TestQuickLogService:
    """Tests for QuickLogService."""

    @pytest.fixture(autouse=True)
    def setup_user(self):
        """Set up a test user for each test."""
        self.user_id = uuid4()

    async def test_create_idempotent(self):
        """Test that creating a quick log with same dedupe_key is idempotent."""
        from app.db.session import async_session_factory

        async with async_session_factory() as session:
            repo = QuickLogRepository(session)
            service = QuickLogService(repo)

            quick = QuickLogEntry(
                id=uuid4(),
                user_id=self.user_id,
                type=QuickLogType.symptom,
                value_text="Test symptom",
                note=None,
                observed_at=__import__("datetime").datetime(2026, 12, 15, 14, 30, 0),
                tz_offset_minutes=+330,
                source="user_entered",
                dedupe_key="test-dedupe-001",
            )
            session.add(quick)
            await session.flush()

            # First create
            result1 = await service.create(quick, type="symptom", value_text="Test symptom",
                                           note=None, observed_at=__import__("datetime").datetime(2026, 12, 15, 14, 30, 0),
                                           tz_offset_minutes=+330, source="user_entered",
                                           dedupe_key="test-dedupe-001")
            assert result1 is not None

            # Second create with same dedupe_key should return existing
            result2 = await service.create(quick, type="symptom", value_text="Test symptom",
                                           note=None, observed_at=__import__("datetime").datetime(2026, 12, 15, 14, 30, 0),
                                           tz_offset_minutes=+330, source="user_entered",
                                           dedupe_key="test-dedupe-001")
            assert result2 is result1  # Same object (idempotent)

    async def test_list_for_user(self):
        """Test listing quick logs for a user."""
        from app.db.session import async_session_factory

        async with async_session_factory() as session:
            repo = QuickLogRepository(session)
            service = QuickLogService(repo)

            result = await service.list_for_user(
                self.user_id,
                log_type=None,
                cursor=None,
                limit=50,
            )
            assert "items" in result
            assert "next_cursor" in result
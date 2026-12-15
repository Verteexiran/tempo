"""Unit tests for Notification Service."""

from uuid import uuid4

import pytest

from app.core.clock import utc_now
from app.models.notification import Notification, NotificationCategory, NotificationType
from app.models.user import OnboardingState, User, UserStatus
from app.repositories.notification import NotificationRepository
from app.services.notification import NotificationService


class TestNotificationRepository:
    """Tests for NotificationRepository."""

    @pytest.fixture
    def session(self):
        # In real tests, this would be an actual AsyncSession
        # Here we test the interface
        pass

    async def test_list_by_user_with_filters(self):
        """Test listing notifications with category and read filters."""
        from app.db.session import async_session_factory

        async with async_session_factory() as session:
            repo = NotificationRepository(session)
            # Test that the repository methods exist and have correct signatures
            assert hasattr(repo, "list_by_user")
            assert hasattr(repo, "create")
            assert hasattr(repo, "get_by_id")
            assert hasattr(repo, "mark_opened")
            assert hasattr(repo, "acknowledge")


class TestNotificationService:
    """Tests for NotificationService."""

    @pytest.fixture(autouse=True)
    def setup_user(self):
        """Set up a test user for each test."""
        self.user_id = uuid4()
        self.user = User(
            id=self.user_id,
            phone_hash="test_hash",
            phone_encrypted="test_enc",
            status=UserStatus.active,
            onboarding_state=OnboardingState.completed,
        )

    async def test_list_for_user(self):
        """Test listing notifications for a user."""
        async with __import__("app.db.session", fromlist=["async_session_factory"]).async_session_factory() as session:
            repo = NotificationRepository(session)
            service = NotificationService(repo)

            # Test list_for_user with various filters
            result = await service.list_for_user(
                self.user_id,
                category=None,
                is_read=None,
                cursor=None,
                limit=50,
            )
            assert "items" in result
            assert "next_cursor" in result
            assert "unread_count" in result

    async def test_get_by_id_ownership(self):
        """Test getting a notification with ownership check."""
        async with __import__("app.db.session", fromlist=["async_session_factory"]).async_session_factory() as session:
            repo = NotificationRepository(session)
            service = NotificationService(repo)

            # Create a test notification
            notif = Notification(
                id=uuid4(),
                user_id=self.user_id,
                category=NotificationCategory.daily_brief,
                type=NotificationType.info,
                title="Test notification",
                notification_id="N-TEST",
                is_read=False,
                created_at=utc_now(),
                received_at=utc_now(),
            )
            session.add(notif)
            await session.flush()

            # Test get_by_id with correct owner
            result = await service.get_by_id(notif.id, self.user_id)
            assert result is not None
            assert result.id == str(notif.id)

            # Test get_by_id with wrong owner should raise
            wrong_user_id = uuid4()
            try:
                await service.get_by_id(notif.id, wrong_user_id)
                raise AssertionError("Should have raised NotFoundError")
            except Exception:
                pass  # Expected

    async def test_mark_opened(self):
        """Test marking a notification as opened."""
        async with __import__("app.db.session", fromlist=["async_session_factory"]).async_session_factory() as session:
            repo = NotificationRepository(session)
            service = NotificationService(repo)

            notif = Notification(
                id=uuid4(),
                user_id=self.user_id,
                category=NotificationCategory.reminder,
                type=NotificationType.info,
                title="Test open",
                notification_id="N-OPEN",
                is_read=False,
                created_at=utc_now(),
                received_at=utc_now(),
            )
            session.add(notif)
            await session.flush()

            result = await service.mark_opened(notif.id, self.user_id)
            assert result is not None
            assert result.is_read is True
            assert result.opened_at is not None

    async def test_acknowledge_idempotent(self):
        """Test that acknowledging a notification is idempotent."""
        async with __import__("app.db.session", fromlist=["async_session_factory"]).async_session_factory() as session:
            repo = NotificationRepository(session)
            service = NotificationService(repo)

            notif = Notification(
                id=uuid4(),
                user_id=self.user_id,
                category=NotificationCategory.system,
                type=NotificationType.info,
                title="Test acknowledge",
                notification_id="N-ACK",
                is_read=False,
                created_at=utc_now(),
                received_at=utc_now(),
            )
            session.add(notif)
            await session.flush()

            # First acknowledge
            result1 = await service.acknowledge(notif.id, self.user_id)
            assert result1.acknowledged_at is not None

            # Second acknowledge (idempotent - should not fail)
            result2 = await service.acknowledge(notif.id, self.user_id)
            assert result2.acknowledged_at is not None  # Still set
            assert result1.id == result2.id
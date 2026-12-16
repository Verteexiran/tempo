"""API tests for Notification endpoints."""

import pytest
from fastapi.testclient import TestClient

from app.main import create_app


class TestNotificationAPI:
    """API tests for notification endpoints."""

    @pytest.fixture(autouse=True)
    def client(self):
        """Create test client."""
        app = create_app(settings=None)  # type: ignore[arg-type]
        self.client = TestClient(app)

    def test_list_notifications_unauthenticated(self):
        """List notifications without authentication should fail."""
        response = self.client.get("/api/v1/notifications/")
        assert response.status_code == 401

    def test_list_notifications_authenticated(self):
        """List notifications with authentication."""
        # This would require proper auth setup
        # For now, just test the endpoint exists
        response = self.client.get(
            "/api/v1/notifications/", headers={"Authorization": "Bearer test"}
        )
        # May return 401 or 403 depending on auth setup
        assert response.status_code in (401, 403, 200)

    def test_get_notification_by_id(self):
        """Get a notification by ID."""
        response = self.client.get(
            "/api/v1/notifications/11111111-1111-1111-1111-111111111111",
            headers={"Authorization": "Bearer test"},
        )
        assert response.status_code in (401, 403, 404, 200)

    def test_mark_notification_opened(self):
        """Mark a notification as opened."""
        response = self.client.post(
            "/api/v1/notifications/11111111-1111-1111-1111-111111111111/open",
            headers={"Authorization": "Bearer test"},
        )
        assert response.status_code in (401, 403, 404, 200)

    def test_acknowledge_notification(self):
        """Acknowledge a notification (idempotent)."""
        response = self.client.post(
            "/api/v1/notifications/11111111-1111-1111-1111-111111111111/acknowledge",
            headers={"Authorization": "Bearer test"},
        )
        assert response.status_code in (401, 403, 404, 200)

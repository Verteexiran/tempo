"""API tests for Quick Log endpoints."""

import pytest
from fastapi.testclient import TestClient

from app.main import create_app


class TestQuickLogAPI:
    """API tests for quick log endpoints."""

    @pytest.fixture(autouse=True)
    def client(self):
        """Create test client."""
        app = create_app(settings=None)  # type: ignore[arg-type]
        self.client = TestClient(app)

    def test_create_quick_log_unauthenticated(self):
        """Create a quick log without authentication should fail."""
        response = self.client.post("/api/v1/quick_logs/",
                                     json={"type": "symptom", "value_text": "test",
                                           "observed_at": "2026-12-15T14:30:00+03:00",
                                           "tz_offset_minutes": 330,
                                           "source": "user_entered",
                                           "dedupe_key": "test-001"})
        assert response.status_code == 401

    def test_list_quick_logs_unauthenticated(self):
        """List quick logs without authentication should fail."""
        response = self.client.get("/api/v1/quick_logs/")
        assert response.status_code == 401
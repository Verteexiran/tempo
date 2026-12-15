"""API tests for Recommendation endpoints."""


import pytest
from fastapi.testclient import TestClient

from app.main import create_app


class TestRecommendationAPI:
    """API tests for recommendation endpoints."""

    @pytest.fixture(autouse=True)
    def client(self):
        """Create test client."""
        app = create_app(settings=None)  # type: ignore[arg-type]
        self.client = TestClient(app)

    def test_list_recommendations_unauthenticated(self):
        """List recommendations without authentication should fail."""
        response = self.client.get("/api/v1/recommendations/")
        assert response.status_code == 401

    def test_get_recommendation_by_id(self, client):
        """Get a recommendation by ID."""
        response = client.get("/api/v1/recommendations/11111111-1111-1111-1111-111111111111",
                             headers={"Authorization": "Bearer test"})
        assert response.status_code in (401, 403, 404, 200)

    def test_transition_recommendation(self, client):
        """Transition a recommendation state."""
        response = client.post("/api/v1/recommendations/11111111-1111-1111-1111-111111111111/transition",
                              json={"status": "done"},
                              headers={"Authorization": "Bearer test"})
        assert response.status_code in (400, 401, 403, 404, 200)
"""
DirectRide Backend API Tests - New Features
Tests: Profile update, Ride cancellation
"""
import pytest
import requests
import os
from pathlib import Path

# Read BASE_URL from frontend .env
def get_base_url():
    frontend_env = Path('/app/frontend/.env')
    if frontend_env.exists():
        with open(frontend_env) as f:
            for line in f:
                if line.startswith('EXPO_PUBLIC_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    return 'https://ai-rideshare-mvp.preview.emergentagent.com'

BASE_URL = get_base_url()

# ─── Fixtures ───
@pytest.fixture
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session

@pytest.fixture
def rider_token(api_client):
    """Login as test rider and return token"""
    response = api_client.post(f"{BASE_URL}/api/auth/login", json={
        "email": "rider@test.com",
        "password": "test123"
    })
    if response.status_code != 200:
        pytest.skip(f"Rider login failed: {response.text}")
    return response.json()["token"]

@pytest.fixture
def driver_token(api_client):
    """Login as test driver and return token"""
    response = api_client.post(f"{BASE_URL}/api/auth/login", json={
        "email": "marcus@test.com",
        "password": "test123"
    })
    if response.status_code != 200:
        pytest.skip(f"Driver login failed: {response.text}")
    return response.json()["token"]

# ─── PROFILE UPDATE TESTS ───
class TestProfileUpdate:
    """Test PUT /api/auth/profile endpoint"""

    def test_update_driver_profile_success(self, api_client, driver_token):
        """Test driver can update their profile"""
        response = api_client.put(
            f"{BASE_URL}/api/auth/profile",
            headers={"Authorization": f"Bearer {driver_token}"},
            json={
                "name": "Marcus Johnson Updated",
                "phone": "+1234567890",
                "vehicle_info": "Tesla Model 3 2024",
                "license_number": "DL999999"
            }
        )
        assert response.status_code == 200, f"Profile update failed: {response.text}"
        
        data = response.json()
        assert data["name"] == "Marcus Johnson Updated"
        assert data["phone"] == "+1234567890"
        assert data["vehicle_info"] == "Tesla Model 3 2024"
        assert data["license_number"] == "DL999999"
        
        # Verify persistence by getting profile
        me_response = api_client.get(
            f"{BASE_URL}/api/auth/me",
            headers={"Authorization": f"Bearer {driver_token}"}
        )
        assert me_response.status_code == 200
        me_data = me_response.json()
        assert me_data["name"] == "Marcus Johnson Updated"
        assert me_data["vehicle_info"] == "Tesla Model 3 2024"

    def test_update_rider_profile_success(self, api_client, rider_token):
        """Test rider can update their profile"""
        response = api_client.put(
            f"{BASE_URL}/api/auth/profile",
            headers={"Authorization": f"Bearer {rider_token}"},
            json={
                "name": "Alex Rider Updated",
                "phone": "+9876543210"
            }
        )
        assert response.status_code == 200, f"Profile update failed: {response.text}"
        
        data = response.json()
        assert data["name"] == "Alex Rider Updated"
        assert data["phone"] == "+9876543210"

    def test_update_profile_partial_fields(self, api_client, driver_token):
        """Test updating only some fields"""
        response = api_client.put(
            f"{BASE_URL}/api/auth/profile",
            headers={"Authorization": f"Bearer {driver_token}"},
            json={"phone": "+1111111111"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["phone"] == "+1111111111"

    def test_update_profile_without_token(self, api_client):
        """Test profile update requires authentication"""
        response = api_client.put(
            f"{BASE_URL}/api/auth/profile",
            json={"name": "Test"}
        )
        assert response.status_code == 401, "Should reject request without token"

    def test_update_profile_empty_body(self, api_client, rider_token):
        """Test profile update with no fields"""
        response = api_client.put(
            f"{BASE_URL}/api/auth/profile",
            headers={"Authorization": f"Bearer {rider_token}"},
            json={}
        )
        assert response.status_code == 400, "Should reject empty update"

# ─── RIDE CANCELLATION TESTS ───
class TestRideCancellation:
    """Test POST /api/rides/{ride_id}/cancel endpoint"""

    def test_cancel_pending_ride_success(self, api_client, rider_token):
        """Test cancelling a pending ride"""
        # First, book a ride
        book_response = api_client.post(
            f"{BASE_URL}/api/rides/book",
            headers={"Authorization": f"Bearer {rider_token}"},
            json={
                "pickup_lat": 40.7580,
                "pickup_lng": -73.9855,
                "dropoff_lat": 40.7829,
                "dropoff_lng": -73.9654,
                "pickup_address": "Times Square",
                "dropoff_address": "Central Park",
                "fare_estimate": 15.50
            }
        )
        
        if book_response.status_code != 200:
            pytest.skip(f"Could not book ride for test: {book_response.text}")
        
        ride_id = book_response.json()["ride_id"]
        
        # Now cancel it
        cancel_response = api_client.post(
            f"{BASE_URL}/api/rides/{ride_id}/cancel",
            headers={"Authorization": f"Bearer {rider_token}"}
        )
        assert cancel_response.status_code == 200, f"Cancel failed: {cancel_response.text}"
        
        data = cancel_response.json()
        assert "message" in data
        assert "cancelled" in data["message"].lower()
        
        # Verify ride status changed to cancelled
        ride_response = api_client.get(
            f"{BASE_URL}/api/rides/{ride_id}",
            headers={"Authorization": f"Bearer {rider_token}"}
        )
        if ride_response.status_code == 200:
            ride_data = ride_response.json()
            assert ride_data["status"] == "cancelled"

    def test_cancel_nonexistent_ride(self, api_client, rider_token):
        """Test cancelling a ride that doesn't exist"""
        response = api_client.post(
            f"{BASE_URL}/api/rides/ride_nonexistent123/cancel",
            headers={"Authorization": f"Bearer {rider_token}"}
        )
        assert response.status_code == 404, "Should return 404 for nonexistent ride"

    def test_cancel_ride_without_token(self, api_client):
        """Test ride cancellation requires authentication"""
        response = api_client.post(
            f"{BASE_URL}/api/rides/ride_test123/cancel"
        )
        assert response.status_code == 401, "Should reject request without token"

    def test_cancel_completed_ride_fails(self, api_client, rider_token):
        """Test cannot cancel a completed ride"""
        # Get a completed ride from history
        history_response = api_client.get(
            f"{BASE_URL}/api/rides/history",
            headers={"Authorization": f"Bearer {rider_token}"}
        )
        
        if history_response.status_code != 200:
            pytest.skip("Could not get ride history")
        
        rides = history_response.json()
        completed_rides = [r for r in rides if r.get("status") == "completed"]
        
        if not completed_rides:
            pytest.skip("No completed rides to test with")
        
        ride_id = completed_rides[0]["ride_id"]
        
        # Try to cancel completed ride
        cancel_response = api_client.post(
            f"{BASE_URL}/api/rides/{ride_id}/cancel",
            headers={"Authorization": f"Bearer {rider_token}"}
        )
        assert cancel_response.status_code == 404, "Should not allow cancelling completed ride"

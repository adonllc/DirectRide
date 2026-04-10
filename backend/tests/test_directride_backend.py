"""
DirectRide Backend API Tests
Tests: Auth, Rides, Driver, Subscriptions, Admin, AI endpoints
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

@pytest.fixture
def admin_token(api_client):
    """Login as admin and return token"""
    response = api_client.post(f"{BASE_URL}/api/auth/login", json={
        "email": "admin@directride.com",
        "password": "admin123"
    })
    if response.status_code != 200:
        pytest.skip(f"Admin login failed: {response.text}")
    return response.json()["token"]

# ─── AUTH TESTS ───
class TestAuth:
    """Authentication endpoint tests"""

    def test_login_rider_success(self, api_client):
        """Test rider login with correct credentials"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": "rider@test.com",
            "password": "test123"
        })
        assert response.status_code == 200, f"Login failed: {response.text}"
        
        data = response.json()
        assert "token" in data, "Token missing in response"
        assert "user" in data, "User data missing in response"
        assert data["user"]["email"] == "rider@test.com"
        assert data["user"]["role"] == "rider"
        assert data["user"]["name"] == "Alex Rider"

    def test_login_driver_success(self, api_client):
        """Test driver login with correct credentials"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": "marcus@test.com",
            "password": "test123"
        })
        assert response.status_code == 200, f"Login failed: {response.text}"
        
        data = response.json()
        assert "token" in data
        assert data["user"]["email"] == "marcus@test.com"
        assert data["user"]["role"] == "driver"

    def test_login_admin_success(self, api_client):
        """Test admin login with correct credentials"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": "admin@directride.com",
            "password": "admin123"
        })
        assert response.status_code == 200, f"Login failed: {response.text}"
        
        data = response.json()
        assert "token" in data
        assert data["user"]["email"] == "admin@directride.com"
        assert data["user"]["role"] == "admin"

    def test_login_invalid_credentials(self, api_client):
        """Test login with wrong password"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": "rider@test.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401, "Should reject invalid credentials"

    def test_get_me_with_token(self, api_client, rider_token):
        """Test /auth/me endpoint with valid token"""
        response = api_client.get(
            f"{BASE_URL}/api/auth/me",
            headers={"Authorization": f"Bearer {rider_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "rider@test.com"
        assert data["role"] == "rider"

    def test_get_me_without_token(self, api_client):
        """Test /auth/me endpoint without token"""
        response = api_client.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 401, "Should reject request without token"

# ─── RIDE TESTS ───
class TestRides:
    """Ride endpoint tests"""

    def test_estimate_ride(self, api_client, rider_token):
        """Test ride fare estimation"""
        response = api_client.post(
            f"{BASE_URL}/api/rides/estimate",
            headers={"Authorization": f"Bearer {rider_token}"},
            json={
                "pickup_lat": 40.7580,
                "pickup_lng": -73.9855,
                "dropoff_lat": 40.7829,
                "dropoff_lng": -73.9654,
                "pickup_address": "Times Square",
                "dropoff_address": "Central Park"
            }
        )
        assert response.status_code == 200, f"Estimate failed: {response.text}"
        
        data = response.json()
        assert "distance_km" in data
        assert "duration_min" in data
        assert "fare_estimate" in data
        assert "available_drivers" in data
        assert "breakdown" in data
        assert data["fare_estimate"] > 0
        assert isinstance(data["distance_km"], (int, float))
        assert isinstance(data["duration_min"], (int, float))

    def test_ride_history(self, api_client, rider_token):
        """Test getting ride history for rider"""
        response = api_client.get(
            f"{BASE_URL}/api/rides/history",
            headers={"Authorization": f"Bearer {rider_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list), "History should be a list"
        # Rider should have seeded rides
        if len(data) > 0:
            ride = data[0]
            assert "ride_id" in ride
            assert "status" in ride
            assert "fare_estimate" in ride

# ─── DRIVER TESTS ───
class TestDriver:
    """Driver endpoint tests"""

    def test_driver_earnings(self, api_client, driver_token):
        """Test driver earnings endpoint"""
        response = api_client.get(
            f"{BASE_URL}/api/driver/earnings",
            headers={"Authorization": f"Bearer {driver_token}"}
        )
        assert response.status_code == 200, f"Earnings failed: {response.text}"
        
        data = response.json()
        assert "total_earnings" in data
        assert "total_rides" in data
        assert "today_earnings" in data
        assert "week_earnings" in data
        assert "avg_fare" in data
        assert isinstance(data["total_earnings"], (int, float))

    def test_driver_stats(self, api_client, driver_token):
        """Test driver stats endpoint"""
        response = api_client.get(
            f"{BASE_URL}/api/driver/stats",
            headers={"Authorization": f"Bearer {driver_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "user_id" in data
        assert "role" in data
        assert data["role"] == "driver"
        assert "subscription_tier" in data
        assert "total_earnings" in data

    def test_driver_pending_rides(self, api_client, driver_token):
        """Test getting pending rides for driver"""
        response = api_client.get(
            f"{BASE_URL}/api/driver/rides/pending",
            headers={"Authorization": f"Bearer {driver_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)

    def test_update_driver_status(self, api_client, driver_token):
        """Test updating driver online/offline status"""
        response = api_client.put(
            f"{BASE_URL}/api/driver/status",
            headers={"Authorization": f"Bearer {driver_token}"},
            json={"is_online": True, "lat": 40.7580, "lng": -73.9855}
        )
        assert response.status_code == 200
        data = response.json()
        assert "is_online" in data
        assert data["is_online"] == True

# ─── SUBSCRIPTION TESTS ───
class TestSubscriptions:
    """Subscription endpoint tests"""

    def test_get_subscription_plans(self, api_client):
        """Test getting subscription plans (should return 3 plans)"""
        response = api_client.get(f"{BASE_URL}/api/subscriptions/plans")
        assert response.status_code == 200, f"Plans failed: {response.text}"
        
        data = response.json()
        assert isinstance(data, dict), "Plans should be a dict"
        assert len(data) == 3, f"Should have 3 plans, got {len(data)}"
        assert "basic" in data
        assert "pro" in data
        assert "elite" in data
        
        # Verify plan structure
        assert data["basic"]["name"] == "Basic"
        assert data["basic"]["price"] == 29.00
        assert "features" in data["basic"]
        
        assert data["pro"]["price"] == 59.00
        assert data["elite"]["price"] == 99.00

    def test_get_my_subscription(self, api_client, driver_token):
        """Test getting driver's current subscription"""
        response = api_client.get(
            f"{BASE_URL}/api/subscriptions/my",
            headers={"Authorization": f"Bearer {driver_token}"}
        )
        assert response.status_code == 200
        # Response can be subscription object or {"status": "none"}

# ─── ADMIN TESTS ───
class TestAdmin:
    """Admin endpoint tests"""

    def test_admin_analytics(self, api_client, admin_token):
        """Test admin analytics endpoint"""
        response = api_client.get(
            f"{BASE_URL}/api/admin/analytics",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200, f"Analytics failed: {response.text}"
        
        data = response.json()
        assert "total_riders" in data
        assert "total_drivers" in data
        assert "active_drivers" in data
        assert "total_rides" in data
        assert "completed_rides" in data
        assert "active_subscriptions" in data
        assert "total_revenue" in data
        
        # Verify data types
        assert isinstance(data["total_riders"], int)
        assert isinstance(data["total_drivers"], int)
        assert isinstance(data["total_revenue"], (int, float))

    def test_admin_list_drivers(self, api_client, admin_token):
        """Test admin drivers list endpoint"""
        response = api_client.get(
            f"{BASE_URL}/api/admin/drivers",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 5, "Should have at least 5 seeded drivers"
        
        if len(data) > 0:
            driver = data[0]
            assert "user_id" in driver
            assert "email" in driver
            assert "role" in driver
            assert driver["role"] == "driver"

    def test_admin_access_denied_for_rider(self, api_client, rider_token):
        """Test that rider cannot access admin endpoints"""
        response = api_client.get(
            f"{BASE_URL}/api/admin/analytics",
            headers={"Authorization": f"Bearer {rider_token}"}
        )
        assert response.status_code == 403, "Rider should not access admin endpoints"

# ─── LOCATION TESTS ───
class TestLocations:
    """Location and driver nearby tests"""

    def test_get_locations(self, api_client):
        """Test getting predefined locations"""
        response = api_client.get(f"{BASE_URL}/api/locations")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 8, "Should have at least 8 NYC locations"
        
        if len(data) > 0:
            loc = data[0]
            assert "name" in loc
            assert "lat" in loc
            assert "lng" in loc

    def test_nearby_drivers(self, api_client):
        """Test getting nearby drivers"""
        response = api_client.get(
            f"{BASE_URL}/api/drivers/nearby",
            params={"lat": 40.758, "lng": -73.985}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        # Should have online drivers from seeded data
        if len(data) > 0:
            driver = data[0]
            assert "user_id" in driver
            assert "name" in driver
            assert "distance_km" in driver
            assert "is_online" in driver

# ─── REGISTRATION TEST ───
class TestRegistration:
    """Registration flow tests"""

    def test_register_new_rider(self, api_client):
        """Test registering a new rider"""
        import random
        email = f"test_rider_{random.randint(1000, 9999)}@test.com"
        
        response = api_client.post(f"{BASE_URL}/api/auth/register", json={
            "email": email,
            "password": "testpass123",
            "name": "Test Rider",
            "role": "rider"
        })
        assert response.status_code == 200, f"Registration failed: {response.text}"
        
        data = response.json()
        assert "token" in data
        assert "user" in data
        assert data["user"]["email"] == email
        assert data["user"]["role"] == "rider"
        
        # Verify user can login
        login_response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": email,
            "password": "testpass123"
        })
        assert login_response.status_code == 200

    def test_register_new_driver(self, api_client):
        """Test registering a new driver"""
        import random
        email = f"test_driver_{random.randint(1000, 9999)}@test.com"
        
        response = api_client.post(f"{BASE_URL}/api/auth/register", json={
            "email": email,
            "password": "testpass123",
            "name": "Test Driver",
            "role": "driver"
        })
        assert response.status_code == 200
        
        data = response.json()
        assert data["user"]["role"] == "driver"
        assert "subscription_tier" in data["user"]
        assert "is_online" in data["user"]

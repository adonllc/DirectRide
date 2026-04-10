from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, logging, uuid, bcrypt, jwt, secrets, math, random, httpx
from datetime import datetime, timezone, timedelta
from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from bson import ObjectId

# ─── Config ───
JWT_ALGORITHM = "HS256"
SUBSCRIPTION_PLANS = {
    "basic": {"name": "Basic", "price": 29.00, "features": ["Accept rides", "Basic support", "Standard visibility"]},
    "pro": {"name": "Pro", "price": 59.00, "features": ["Priority matching", "Analytics dashboard", "Email support", "Boosted visibility"]},
    "elite": {"name": "Elite", "price": 99.00, "features": ["Top priority matching", "Full analytics + AI", "24/7 support", "Max visibility", "Fleet tools"]},
}
LOCATIONS = [
    {"name": "Times Square", "lat": 40.7580, "lng": -73.9855},
    {"name": "Central Park", "lat": 40.7829, "lng": -73.9654},
    {"name": "Brooklyn Bridge", "lat": 40.7061, "lng": -73.9969},
    {"name": "JFK Airport", "lat": 40.6413, "lng": -73.7781},
    {"name": "Grand Central", "lat": 40.7527, "lng": -73.9772},
    {"name": "Wall Street", "lat": 40.7074, "lng": -74.0113},
    {"name": "Harlem", "lat": 40.8116, "lng": -73.9465},
    {"name": "SoHo", "lat": 40.7233, "lng": -73.9985},
]

# ─── MongoDB ───
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'directride')]

# ─── App ───
app = FastAPI(title="DirectRide API")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ─── Auth Helpers ───
def get_jwt_secret():
    return os.environ["JWT_SECRET"]

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

def create_access_token(user_id: str, email: str, role: str) -> str:
    payload = {"sub": user_id, "email": email, "role": role,
               "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "access"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=30), "type": "refresh"}
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    token = None
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        token = auth_header[7:]
    if not token:
        token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"user_id": payload["sub"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def user_response(user: dict) -> dict:
    u = {k: v for k, v in user.items() if k != "_id" and k != "password_hash"}
    return u

def calc_distance(lat1, lng1, lat2, lng2):
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng/2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))

def calc_fare(distance_km, duration_min):
    base = 2.50
    per_km = 1.50
    per_min = 0.25
    fare = base + (distance_km * per_km) + (duration_min * per_min)
    return round(max(fare, 5.00), 2)

# ─── Models ───
class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str
    role: str = "rider"
    phone: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class RideEstimateRequest(BaseModel):
    pickup_lat: float
    pickup_lng: float
    dropoff_lat: float
    dropoff_lng: float
    pickup_address: str = ""
    dropoff_address: str = ""

class BookRideRequest(BaseModel):
    pickup_lat: float
    pickup_lng: float
    dropoff_lat: float
    dropoff_lng: float
    pickup_address: str = ""
    dropoff_address: str = ""
    fare_estimate: float

class RateRideRequest(BaseModel):
    rating: int = Field(ge=1, le=5)
    review: str = ""

class SubscriptionCheckoutRequest(BaseModel):
    plan: str
    origin_url: str

class DriverStatusRequest(BaseModel):
    is_online: bool
    lat: Optional[float] = None
    lng: Optional[float] = None

class DemandPredictionRequest(BaseModel):
    lat: float = 40.7580
    lng: float = -73.9855

class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    vehicle_info: Optional[str] = None
    license_number: Optional[str] = None

# ─── AUTH ROUTES ───
auth_router = APIRouter(prefix="/auth", tags=["auth"])

@auth_router.post("/register")
async def register(req: RegisterRequest):
    email = req.email.lower().strip()
    if await db.users.find_one({"email": email}):
        raise HTTPException(400, "Email already registered")
    if req.role not in ("rider", "driver"):
        raise HTTPException(400, "Role must be rider or driver")
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    user = {
        "user_id": user_id, "email": email, "name": req.name,
        "password_hash": hash_password(req.password), "role": req.role,
        "phone": req.phone or "", "created_at": datetime.now(timezone.utc).isoformat(),
        "profile_pic": "", "rating": 5.0, "total_rides": 0,
    }
    if req.role == "driver":
        user.update({
            "vehicle_info": "", "license_number": "", "is_online": False,
            "location": {"lat": 40.7580 + random.uniform(-0.02, 0.02), "lng": -73.9855 + random.uniform(-0.02, 0.02)},
            "subscription_tier": None, "subscription_status": "none",
            "total_earnings": 0.0, "boost_active": False, "approved": False,
        })
    await db.users.insert_one(user)
    token = create_access_token(user_id, email, req.role)
    return {"token": token, "user": user_response(user)}

@auth_router.post("/login")
async def login(req: LoginRequest):
    email = req.email.lower().strip()
    identifier = email
    attempt = await db.login_attempts.find_one({"identifier": identifier}, {"_id": 0})
    if attempt and attempt.get("locked_until"):
        locked = datetime.fromisoformat(attempt["locked_until"]) if isinstance(attempt["locked_until"], str) else attempt["locked_until"]
        if locked.tzinfo is None:
            locked = locked.replace(tzinfo=timezone.utc)
        if locked > datetime.now(timezone.utc):
            raise HTTPException(429, "Too many attempts. Try again later.")
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user or not verify_password(req.password, user["password_hash"]):
        attempts = (attempt.get("attempts", 0) if attempt else 0) + 1
        update = {"identifier": identifier, "attempts": attempts, "last_attempt": datetime.now(timezone.utc).isoformat()}
        if attempts >= 5:
            update["locked_until"] = (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()
        await db.login_attempts.update_one({"identifier": identifier}, {"$set": update}, upsert=True)
        raise HTTPException(401, "Invalid email or password")
    await db.login_attempts.delete_one({"identifier": identifier})
    token = create_access_token(user["user_id"], email, user["role"])
    return {"token": token, "user": user_response(user)}

@auth_router.get("/me")
async def get_me(user=Depends(get_current_user)):
    return user

@auth_router.post("/logout")
async def logout():
    return {"message": "Logged out"}

@auth_router.put("/profile")
async def update_profile(req: UpdateProfileRequest, user=Depends(get_current_user)):
    update = {}
    if req.name is not None: update["name"] = req.name
    if req.phone is not None: update["phone"] = req.phone
    if req.vehicle_info is not None: update["vehicle_info"] = req.vehicle_info
    if req.license_number is not None: update["license_number"] = req.license_number
    if not update:
        raise HTTPException(400, "Nothing to update")
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": update})
    updated = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password_hash": 0})
    return updated

@auth_router.post("/google-session")
async def google_session(request: Request):
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(400, "session_id required")
    async with httpx.AsyncClient() as hclient:
        resp = await hclient.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        if resp.status_code != 200:
            raise HTTPException(401, "Invalid session")
        data = resp.json()
    email = data["email"].lower()
    user = await db.users.find_one({"email": email}, {"_id": 0})
    if not user:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user = {
            "user_id": user_id, "email": email, "name": data.get("name", ""),
            "password_hash": "", "role": "rider", "phone": "",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "profile_pic": data.get("picture", ""), "rating": 5.0, "total_rides": 0,
        }
        await db.users.insert_one(user)
    token = create_access_token(user["user_id"], email, user["role"])
    return {"token": token, "user": user_response(user)}

# ─── RIDE ROUTES ───
ride_router = APIRouter(prefix="/rides", tags=["rides"])

@ride_router.post("/estimate")
async def estimate_ride(req: RideEstimateRequest, user=Depends(get_current_user)):
    distance = calc_distance(req.pickup_lat, req.pickup_lng, req.dropoff_lat, req.dropoff_lng)
    road_distance = distance * 1.3
    duration = road_distance / 0.5  # avg 30km/h in city
    fare = calc_fare(road_distance, duration)
    online_drivers = await db.users.count_documents({"role": "driver", "is_online": True, "subscription_status": "active"})
    return {
        "distance_km": round(road_distance, 1),
        "duration_min": round(duration, 0),
        "fare_estimate": fare,
        "available_drivers": online_drivers,
        "breakdown": {"base_fare": 2.50, "distance_charge": round(road_distance * 1.50, 2),
                       "time_charge": round(duration * 0.25, 2), "platform_fee": 0.00}
    }

@ride_router.post("/book")
async def book_ride(req: BookRideRequest, user=Depends(get_current_user)):
    if user["role"] != "rider":
        raise HTTPException(403, "Only riders can book rides")
    active = await db.rides.find_one({"rider_id": user["user_id"], "status": {"$in": ["pending", "accepted", "in_progress"]}}, {"_id": 0})
    if active:
        raise HTTPException(400, "You already have an active ride")
    drivers = await db.users.find(
        {"role": "driver", "is_online": True, "subscription_status": "active", "approved": True},
        {"_id": 0}
    ).to_list(100)
    if not drivers:
        raise HTTPException(404, "No drivers available")
    nearest = min(drivers, key=lambda d: calc_distance(
        req.pickup_lat, req.pickup_lng, d.get("location", {}).get("lat", 0), d.get("location", {}).get("lng", 0)))
    ride_id = f"ride_{uuid.uuid4().hex[:12]}"
    distance = calc_distance(req.pickup_lat, req.pickup_lng, req.dropoff_lat, req.dropoff_lng) * 1.3
    duration = distance / 0.5
    ride = {
        "ride_id": ride_id, "rider_id": user["user_id"], "rider_name": user["name"],
        "driver_id": nearest["user_id"], "driver_name": nearest["name"],
        "pickup": {"lat": req.pickup_lat, "lng": req.pickup_lng, "address": req.pickup_address},
        "dropoff": {"lat": req.dropoff_lat, "lng": req.dropoff_lng, "address": req.dropoff_address},
        "fare_estimate": req.fare_estimate, "actual_fare": req.fare_estimate,
        "distance_km": round(distance, 1), "duration_min": round(duration, 0),
        "status": "pending", "created_at": datetime.now(timezone.utc).isoformat(),
        "accepted_at": None, "completed_at": None, "rating": None, "review": None,
    }
    await db.rides.insert_one(ride)
    ride.pop("_id", None)
    return ride

@ride_router.get("/active")
async def get_active_ride(user=Depends(get_current_user)):
    ride = await db.rides.find_one(
        {"rider_id": user["user_id"], "status": {"$in": ["pending", "accepted", "in_progress"]}},
        {"_id": 0})
    if not ride:
        return {"ride": None}
    driver = await db.users.find_one({"user_id": ride.get("driver_id")}, {"_id": 0, "password_hash": 0})
    return {"ride": ride, "driver": driver}

@ride_router.get("/history")
async def ride_history(user=Depends(get_current_user)):
    query = {"rider_id": user["user_id"]} if user["role"] == "rider" else {"driver_id": user["user_id"]}
    rides = await db.rides.find(query, {"_id": 0}).sort("created_at", -1).to_list(50)
    return rides

@ride_router.post("/{ride_id}/rate")
async def rate_ride(ride_id: str, req: RateRideRequest, user=Depends(get_current_user)):
    ride = await db.rides.find_one({"ride_id": ride_id, "rider_id": user["user_id"]}, {"_id": 0})
    if not ride:
        raise HTTPException(404, "Ride not found")
    if ride["status"] != "completed":
        raise HTTPException(400, "Can only rate completed rides")
    await db.rides.update_one({"ride_id": ride_id}, {"$set": {"rating": req.rating, "review": req.review}})
    driver_rides = await db.rides.find({"driver_id": ride["driver_id"], "rating": {"$ne": None}}, {"_id": 0, "rating": 1}).to_list(1000)
    if driver_rides:
        avg = sum(r["rating"] for r in driver_rides) / len(driver_rides)
        await db.users.update_one({"user_id": ride["driver_id"]}, {"$set": {"rating": round(avg, 1)}})
    return {"message": "Rating submitted"}

@ride_router.get("/{ride_id}")
async def get_ride(ride_id: str, user=Depends(get_current_user)):
    ride = await db.rides.find_one({"ride_id": ride_id}, {"_id": 0})
    if not ride:
        raise HTTPException(404, "Ride not found")
    return ride

@ride_router.post("/{ride_id}/cancel")
async def cancel_ride(ride_id: str, user=Depends(get_current_user)):
    ride = await db.rides.find_one({"ride_id": ride_id, "rider_id": user["user_id"],
                                     "status": {"$in": ["pending", "accepted"]}}, {"_id": 0})
    if not ride:
        raise HTTPException(404, "Ride not found or cannot be cancelled")
    await db.rides.update_one({"ride_id": ride_id},
        {"$set": {"status": "cancelled", "completed_at": datetime.now(timezone.utc).isoformat()}})
    return {"message": "Ride cancelled"}

# ─── DRIVER ROUTES ───
driver_router = APIRouter(prefix="/driver", tags=["driver"])

@driver_router.put("/status")
async def update_driver_status(req: DriverStatusRequest, user=Depends(get_current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Only drivers")
    update: Dict = {"is_online": req.is_online}
    if req.lat and req.lng:
        update["location"] = {"lat": req.lat, "lng": req.lng}
    await db.users.update_one({"user_id": user["user_id"]}, {"$set": update})
    return {"is_online": req.is_online}

@driver_router.get("/rides/pending")
async def get_pending_rides(user=Depends(get_current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Only drivers")
    rides = await db.rides.find({"driver_id": user["user_id"], "status": "pending"}, {"_id": 0}).to_list(20)
    return rides

@driver_router.get("/rides/active")
async def get_driver_active_ride(user=Depends(get_current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Only drivers")
    ride = await db.rides.find_one(
        {"driver_id": user["user_id"], "status": {"$in": ["accepted", "in_progress"]}}, {"_id": 0})
    return {"ride": ride}

@driver_router.post("/rides/{ride_id}/accept")
async def accept_ride(ride_id: str, user=Depends(get_current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Only drivers")
    ride = await db.rides.find_one({"ride_id": ride_id, "driver_id": user["user_id"], "status": "pending"}, {"_id": 0})
    if not ride:
        raise HTTPException(404, "Ride not found or already accepted")
    await db.rides.update_one({"ride_id": ride_id},
        {"$set": {"status": "accepted", "accepted_at": datetime.now(timezone.utc).isoformat()}})
    return {"message": "Ride accepted", "ride_id": ride_id}

@driver_router.post("/rides/{ride_id}/start")
async def start_ride(ride_id: str, user=Depends(get_current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Only drivers")
    ride = await db.rides.find_one({"ride_id": ride_id, "driver_id": user["user_id"], "status": "accepted"}, {"_id": 0})
    if not ride:
        raise HTTPException(404, "Ride not found")
    await db.rides.update_one({"ride_id": ride_id}, {"$set": {"status": "in_progress"}})
    return {"message": "Ride started"}

@driver_router.post("/rides/{ride_id}/complete")
async def complete_ride(ride_id: str, user=Depends(get_current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Only drivers")
    ride = await db.rides.find_one({"ride_id": ride_id, "driver_id": user["user_id"],
                                     "status": {"$in": ["accepted", "in_progress"]}}, {"_id": 0})
    if not ride:
        raise HTTPException(404, "Ride not found")
    fare = ride.get("actual_fare", ride.get("fare_estimate", 0))
    await db.rides.update_one({"ride_id": ride_id},
        {"$set": {"status": "completed", "completed_at": datetime.now(timezone.utc).isoformat()}})
    await db.users.update_one({"user_id": user["user_id"]},
        {"$inc": {"total_earnings": fare, "total_rides": 1}})
    await db.users.update_one({"user_id": ride["rider_id"]}, {"$inc": {"total_rides": 1}})
    return {"message": "Ride completed", "fare": fare}

@driver_router.get("/earnings")
async def get_earnings(user=Depends(get_current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Only drivers")
    completed = await db.rides.find({"driver_id": user["user_id"], "status": "completed"}, {"_id": 0}).to_list(1000)
    total = sum(r.get("actual_fare", 0) for r in completed)
    today = datetime.now(timezone.utc).date().isoformat()
    today_rides = [r for r in completed if r.get("completed_at", "").startswith(today)]
    today_earnings = sum(r.get("actual_fare", 0) for r in today_rides)
    week_start = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    week_rides = [r for r in completed if r.get("completed_at", "") >= week_start]
    week_earnings = sum(r.get("actual_fare", 0) for r in week_rides)
    return {
        "total_earnings": round(total, 2), "total_rides": len(completed),
        "today_earnings": round(today_earnings, 2), "today_rides": len(today_rides),
        "week_earnings": round(week_earnings, 2), "week_rides": len(week_rides),
        "avg_fare": round(total / len(completed), 2) if completed else 0,
        "recent_rides": completed[:5],
    }

@driver_router.get("/stats")
async def get_driver_stats(user=Depends(get_current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Only drivers")
    full = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password_hash": 0})
    return full

# ─── SUBSCRIPTION ROUTES ───
sub_router = APIRouter(prefix="/subscriptions", tags=["subscriptions"])

@sub_router.get("/plans")
async def get_plans():
    return SUBSCRIPTION_PLANS

@sub_router.post("/checkout")
async def create_subscription_checkout(req: SubscriptionCheckoutRequest, user=Depends(get_current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Only drivers can subscribe")
    if req.plan not in SUBSCRIPTION_PLANS:
        raise HTTPException(400, "Invalid plan")
    plan = SUBSCRIPTION_PLANS[req.plan]
    from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionRequest
    api_key = os.environ["STRIPE_API_KEY"]
    host_url = str(req.origin_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
    success_url = f"{host_url}/subscription/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{host_url}/subscription/cancel"
    checkout_req = CheckoutSessionRequest(
        amount=plan["price"], currency="usd",
        success_url=success_url, cancel_url=cancel_url,
        metadata={"user_id": user["user_id"], "plan": req.plan, "type": "subscription"}
    )
    session = await stripe_checkout.create_checkout_session(checkout_req)
    await db.payment_transactions.insert_one({
        "transaction_id": f"txn_{uuid.uuid4().hex[:12]}",
        "user_id": user["user_id"], "session_id": session.session_id,
        "amount": plan["price"], "currency": "usd", "plan": req.plan,
        "status": "pending", "payment_status": "initiated",
        "metadata": {"plan": req.plan, "type": "subscription"},
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    return {"url": session.url, "session_id": session.session_id}

@sub_router.get("/status/{session_id}")
async def check_subscription_status(session_id: str, user=Depends(get_current_user)):
    from emergentintegrations.payments.stripe.checkout import StripeCheckout
    api_key = os.environ["STRIPE_API_KEY"]
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url="")
    status = await stripe_checkout.get_checkout_status(session_id)
    txn = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if txn and txn.get("payment_status") != "paid" and status.payment_status == "paid":
        plan = txn.get("plan", "basic")
        await db.payment_transactions.update_one({"session_id": session_id},
            {"$set": {"status": "completed", "payment_status": "paid"}})
        now = datetime.now(timezone.utc)
        await db.subscriptions.insert_one({
            "subscription_id": f"sub_{uuid.uuid4().hex[:12]}",
            "driver_id": txn["user_id"], "plan": plan,
            "status": "active", "amount": txn["amount"],
            "started_at": now.isoformat(),
            "expires_at": (now + timedelta(days=30)).isoformat(),
            "stripe_session_id": session_id,
        })
        await db.users.update_one({"user_id": txn["user_id"]},
            {"$set": {"subscription_tier": plan, "subscription_status": "active"}})
    return {"status": status.status, "payment_status": status.payment_status,
            "amount_total": status.amount_total, "currency": status.currency}

@sub_router.get("/my")
async def my_subscription(user=Depends(get_current_user)):
    if user["role"] != "driver":
        raise HTTPException(403, "Only drivers")
    sub = await db.subscriptions.find_one({"driver_id": user["user_id"], "status": "active"},
                                           {"_id": 0}, sort=[("started_at", -1)])
    return sub or {"status": "none"}

# ─── ADMIN ROUTES ───
admin_router = APIRouter(prefix="/admin", tags=["admin"])

async def require_admin(request: Request):
    user = await get_current_user(request)
    if user.get("role") != "admin":
        raise HTTPException(403, "Admin only")
    return user

@admin_router.get("/drivers")
async def list_drivers(admin=Depends(require_admin)):
    drivers = await db.users.find({"role": "driver"}, {"_id": 0, "password_hash": 0}).to_list(100)
    return drivers

@admin_router.put("/drivers/{user_id}/approve")
async def approve_driver(user_id: str, admin=Depends(require_admin)):
    result = await db.users.update_one({"user_id": user_id, "role": "driver"}, {"$set": {"approved": True}})
    if result.modified_count == 0:
        raise HTTPException(404, "Driver not found")
    return {"message": "Driver approved"}

@admin_router.get("/analytics")
async def get_analytics(admin=Depends(require_admin)):
    total_riders = await db.users.count_documents({"role": "rider"})
    total_drivers = await db.users.count_documents({"role": "driver"})
    active_drivers = await db.users.count_documents({"role": "driver", "is_online": True})
    total_rides = await db.rides.count_documents({})
    completed_rides = await db.rides.count_documents({"status": "completed"})
    active_subs = await db.users.count_documents({"subscription_status": "active"})
    txns = await db.payment_transactions.find({"payment_status": "paid"}, {"_id": 0, "amount": 1}).to_list(1000)
    revenue = sum(t.get("amount", 0) for t in txns)
    return {
        "total_riders": total_riders, "total_drivers": total_drivers,
        "active_drivers": active_drivers, "total_rides": total_rides,
        "completed_rides": completed_rides, "active_subscriptions": active_subs,
        "total_revenue": round(revenue, 2),
    }

@admin_router.get("/subscriptions")
async def list_subscriptions(admin=Depends(require_admin)):
    subs = await db.subscriptions.find({}, {"_id": 0}).sort("started_at", -1).to_list(100)
    return subs

# ─── AI ROUTES ───
ai_router = APIRouter(prefix="/ai", tags=["ai"])

@ai_router.post("/demand-prediction")
async def demand_prediction(req: DemandPredictionRequest, user=Depends(get_current_user)):
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        api_key = os.environ.get("EMERGENT_LLM_KEY", "")
        chat = LlmChat(api_key=api_key, session_id=f"demand_{uuid.uuid4().hex[:8]}",
                        system_message="You are a ride demand prediction AI for DirectRide. Return JSON with predictions.")
        chat.with_model("openai", "gpt-5.2")
        rides_today = await db.rides.count_documents({})
        msg = UserMessage(text=f"Based on location ({req.lat}, {req.lng}) with {rides_today} total rides, predict demand for the next 6 hours. Return JSON with: hotspots (list of {{name, lat, lng, demand_level: high/medium/low}}), peak_hours (list of strings), and tips (string). Use NYC landmarks.")
        response = await chat.send_message(msg)
        import json
        try:
            data = json.loads(response.replace("```json", "").replace("```", "").strip())
        except Exception:
            data = {"hotspots": [
                {"name": "Times Square", "lat": 40.7580, "lng": -73.9855, "demand_level": "high"},
                {"name": "Grand Central", "lat": 40.7527, "lng": -73.9772, "demand_level": "medium"},
                {"name": "Wall Street", "lat": 40.7074, "lng": -74.0113, "demand_level": "low"},
            ], "peak_hours": ["8-9 AM", "5-7 PM", "10-11 PM"], "tips": "High demand near transit hubs during rush hours."}
        return data
    except Exception as e:
        logger.error(f"AI prediction error: {e}")
        return {"hotspots": [
            {"name": "Times Square", "lat": 40.7580, "lng": -73.9855, "demand_level": "high"},
            {"name": "Central Park", "lat": 40.7829, "lng": -73.9654, "demand_level": "medium"},
        ], "peak_hours": ["8-9 AM", "5-7 PM"], "tips": "Focus on busy areas during peak hours."}

# ─── WEBHOOK ───
@api.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    try:
        from emergentintegrations.payments.stripe.checkout import StripeCheckout
        body = await request.body()
        sig = request.headers.get("Stripe-Signature", "")
        api_key = os.environ["STRIPE_API_KEY"]
        stripe_checkout = StripeCheckout(api_key=api_key, webhook_url="")
        event = await stripe_checkout.handle_webhook(body, sig)
        if event.payment_status == "paid":
            txn = await db.payment_transactions.find_one({"session_id": event.session_id}, {"_id": 0})
            if txn and txn.get("payment_status") != "paid":
                await db.payment_transactions.update_one({"session_id": event.session_id},
                    {"$set": {"status": "completed", "payment_status": "paid"}})
        return {"status": "ok"}
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"status": "error"}

# ─── LOCATIONS ───
@api.get("/locations")
async def get_locations():
    return LOCATIONS

@api.get("/drivers/nearby")
async def nearby_drivers(lat: float = 40.758, lng: float = -73.985):
    drivers = await db.users.find(
        {"role": "driver", "is_online": True}, {"_id": 0, "password_hash": 0, "email": 0}
    ).to_list(50)
    for d in drivers:
        loc = d.get("location", {})
        d["distance_km"] = round(calc_distance(lat, lng, loc.get("lat", 0), loc.get("lng", 0)), 1)
    drivers.sort(key=lambda x: x["distance_km"])
    return drivers[:10]

# ─── REGISTER ROUTERS ───
api.include_router(auth_router)
api.include_router(ride_router)
api.include_router(driver_router)
api.include_router(sub_router)
api.include_router(admin_router)
api.include_router(ai_router)
app.include_router(api)

app.add_middleware(
    CORSMiddleware, allow_credentials=True,
    allow_origins=["*"], allow_methods=["*"], allow_headers=["*"],
)

# ─── STARTUP ───
@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("user_id", unique=True)
    await db.rides.create_index("ride_id", unique=True)
    await db.login_attempts.create_index("identifier")
    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@directride.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "user_id": f"admin_{uuid.uuid4().hex[:12]}",
            "email": admin_email, "name": "Admin", "password_hash": hash_password(admin_password),
            "role": "admin", "phone": "", "created_at": datetime.now(timezone.utc).isoformat(),
            "profile_pic": "", "rating": 5.0, "total_rides": 0,
        })
        logger.info("Admin user seeded")
    # Seed test rider
    if not await db.users.find_one({"email": "rider@test.com"}):
        await db.users.insert_one({
            "user_id": "rider_test001", "email": "rider@test.com", "name": "Alex Rider",
            "password_hash": hash_password("test123"), "role": "rider", "phone": "+1234567890",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "profile_pic": "", "rating": 4.8, "total_rides": 12,
        })
    # Seed test drivers
    driver_seeds = [
        {"name": "Marcus Johnson", "email": "marcus@test.com", "tier": "elite", "online": True, "earnings": 4250.00, "rides": 185, "rating": 4.9},
        {"name": "Sarah Chen", "email": "sarah@test.com", "tier": "pro", "online": True, "earnings": 2890.00, "rides": 124, "rating": 4.7},
        {"name": "David Williams", "email": "david@test.com", "tier": "basic", "online": True, "earnings": 1560.00, "rides": 67, "rating": 4.5},
        {"name": "Emily Rodriguez", "email": "emily@test.com", "tier": "pro", "online": False, "earnings": 3100.00, "rides": 143, "rating": 4.8},
        {"name": "James Lee", "email": "james@test.com", "tier": "elite", "online": True, "earnings": 5670.00, "rides": 231, "rating": 4.9},
    ]
    for i, d in enumerate(driver_seeds):
        if not await db.users.find_one({"email": d["email"]}):
            loc = LOCATIONS[i % len(LOCATIONS)]
            await db.users.insert_one({
                "user_id": f"driver_test{i+1:03d}",
                "email": d["email"], "name": d["name"],
                "password_hash": hash_password("test123"), "role": "driver",
                "phone": f"+1555000{i+1:04d}",
                "created_at": datetime.now(timezone.utc).isoformat(),
                "profile_pic": "", "vehicle_info": f"Toyota Camry 202{i+1}",
                "license_number": f"DL{random.randint(100000,999999)}",
                "is_online": d["online"],
                "location": {"lat": loc["lat"] + random.uniform(-0.005, 0.005),
                              "lng": loc["lng"] + random.uniform(-0.005, 0.005)},
                "subscription_tier": d["tier"], "subscription_status": "active",
                "total_earnings": d["earnings"], "total_rides": d["rides"],
                "rating": d["rating"], "boost_active": False, "approved": True,
            })
    # Seed sample rides
    if await db.rides.count_documents({}) == 0:
        statuses = ["completed"] * 8 + ["cancelled"] * 2
        for i in range(10):
            pickup = random.choice(LOCATIONS)
            dropoff = random.choice([l for l in LOCATIONS if l != pickup])
            dist = calc_distance(pickup["lat"], pickup["lng"], dropoff["lat"], dropoff["lng"]) * 1.3
            dur = dist / 0.5
            fare = calc_fare(dist, dur)
            created = datetime.now(timezone.utc) - timedelta(days=random.randint(1, 30), hours=random.randint(0, 23))
            await db.rides.insert_one({
                "ride_id": f"ride_seed{i+1:03d}",
                "rider_id": "rider_test001", "rider_name": "Alex Rider",
                "driver_id": f"driver_test{random.randint(1,5):03d}",
                "driver_name": driver_seeds[random.randint(0,4)]["name"],
                "pickup": {"lat": pickup["lat"], "lng": pickup["lng"], "address": pickup["name"]},
                "dropoff": {"lat": dropoff["lat"], "lng": dropoff["lng"], "address": dropoff["name"]},
                "fare_estimate": fare, "actual_fare": fare,
                "distance_km": round(dist, 1), "duration_min": round(dur, 0),
                "status": statuses[i], "created_at": created.isoformat(),
                "accepted_at": (created + timedelta(minutes=2)).isoformat() if statuses[i] == "completed" else None,
                "completed_at": (created + timedelta(minutes=int(dur)+5)).isoformat() if statuses[i] == "completed" else None,
                "rating": random.randint(4, 5) if statuses[i] == "completed" and random.random() > 0.3 else None,
                "review": None,
            })
    logger.info("Database seeded successfully")

@app.on_event("shutdown")
async def shutdown():
    client.close()

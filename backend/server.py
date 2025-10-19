from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List, Optional
import uuid
from datetime import datetime, timedelta
from passlib.context import CryptContext
import jwt
from models import *

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'minha_vida_db')]

# Security
SECRET_KEY = os.environ.get('SECRET_KEY', 'minha-vida-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create the main app
app = FastAPI(title="Minha Vida API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============ AUTH UTILITIES ============
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    
    return User(**user)

async def get_admin_user(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ============ STARTUP - CREATE ADMIN USER ============
@app.on_event("startup")
async def create_admin_user():
    admin_email = "gabriel.sanfilippo@hotmail.com"
    admin_exists = await db.users.find_one({"email": admin_email}, {"_id": 0})
    
    if not admin_exists:
        admin_id = str(uuid.uuid4())
        hashed_pw = hash_password("Gabriel123")
        
        admin_user = {
            "id": admin_id,
            "email": admin_email,
            "name": "Gabriel Sanfilippo",
            "password": hashed_pw,
            "role": UserRole.ADMIN,
            "active_modules": [],
            "accent_color": "#007AFF",
            "created_at": datetime.utcnow()
        }
        
        await db.users.insert_one(admin_user)
        logger.info(f"Admin user created: {admin_email}")
    else:
        logger.info("Admin user already exists")

# ============ AUTH ROUTES ============
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    existing_user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    hashed_pw = hash_password(user_data.password)
    
    user_dict = {
        "id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password": hashed_pw,
        "role": UserRole.FREE,
        "active_modules": [],
        "accent_color": "#007AFF",
        "created_at": datetime.utcnow()
    }
    
    await db.users.insert_one(user_dict)
    access_token = create_access_token(data={"sub": user_id})
    
    user_dict.pop("password")
    return Token(access_token=access_token, token_type="bearer", user=User(**user_dict))

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": user["id"]})
    user.pop("password")
    return Token(access_token=access_token, token_type="bearer", user=User(**user))

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@api_router.put("/auth/profile")
async def update_profile(update_data: dict, current_user: User = Depends(get_current_user)):
    allowed_fields = ["name", "accent_color", "active_modules"]
    update_dict = {k: v for k, v in update_data.items() if k in allowed_fields}
    
    if update_dict:
        await db.users.update_one({"id": current_user.id}, {"$set": update_dict})
    
    updated_user = await db.users.find_one({"id": current_user.id}, {"_id": 0})
    updated_user.pop("password")
    return User(**updated_user)

# ============ ADMIN ROUTES ============
@api_router.get("/admin/users", response_model=List[UserManagement])
async def get_all_users(admin: User = Depends(get_admin_user)):
    users = await db.users.find({}, {"_id": 0}).to_list(1000)
    return [UserManagement(id=u["id"], name=u["name"], email=u["email"], role=u["role"], created_at=u["created_at"], active_modules=u.get("active_modules", [])) for u in users]

@api_router.put("/admin/users/{user_id}/role")
async def update_user_role(user_id: str, role_data: dict, admin: User = Depends(get_admin_user)):
    new_role = role_data.get("role")
    if new_role not in [r.value for r in UserRole]:
        raise HTTPException(status_code=400, detail="Invalid role")
    
    result = await db.users.update_one({"id": user_id}, {"$set": {"role": new_role}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Role updated successfully"}

@api_router.get("/admin/stats")
async def get_admin_stats(admin: User = Depends(get_admin_user)):
    total_users = await db.users.count_documents({})
    users_by_role = await db.users.aggregate([{"$group": {"_id": "$role", "count": {"$sum": 1}}}]).to_list(10)
    return {"total_users": total_users, "users_by_role": {item["_id"]: item["count"] for item in users_by_role}}

@api_router.put("/admin/logo")
async def update_logo(logo_data: dict, admin: User = Depends(get_admin_user)):
    logo_base64 = logo_data.get("logo")
    await db.app_config.update_one({"type": "global"}, {"$set": {"logo": logo_base64}}, upsert=True)
    return {"message": "Logo updated successfully"}

@api_router.get("/admin/logo")
async def get_logo():
    config = await db.app_config.find_one({"type": "global"}, {"_id": 0})
    return {"logo": config.get("logo") if config else None}

# ============ CASA (HOME) ROUTES ============
@api_router.get("/casa/stock")
async def get_stock(current_user: User = Depends(get_current_user)):
    items = await db.stock_items.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return items

@api_router.post("/casa/stock")
async def create_stock_item(item_data: dict, current_user: User = Depends(get_current_user)):
    item_id = str(uuid.uuid4())
    item = {"id": item_id, "user_id": current_user.id, **item_data, "created_at": datetime.utcnow().isoformat()}
    await db.stock_items.insert_one(item)
    item.pop("_id", None)  # Remove MongoDB's _id field if it exists
    return item

@api_router.put("/casa/stock/{item_id}")
async def update_stock_item(item_id: str, item_data: dict, current_user: User = Depends(get_current_user)):
    if item_data.get("quantity") == 0:
        item = await db.stock_items.find_one({"id": item_id, "user_id": current_user.id}, {"_id": 0})
        if item:
            shopping_item = {"id": str(uuid.uuid4()), "user_id": current_user.id, "name": item["name"], "category": item.get("category"), "checked": False, "created_at": datetime.utcnow().isoformat()}
            await db.shopping_list.insert_one(shopping_item)
    
    result = await db.stock_items.update_one({"id": item_id, "user_id": current_user.id}, {"$set": item_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"message": "Item updated"}

@api_router.delete("/casa/stock/{item_id}")
async def delete_stock_item(item_id: str, current_user: User = Depends(get_current_user)):
    result = await db.stock_items.delete_one({"id": item_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"message": "Item deleted"}

@api_router.get("/casa/shopping")
async def get_shopping_list(current_user: User = Depends(get_current_user)):
    items = await db.shopping_list.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return items

@api_router.post("/casa/shopping")
async def create_shopping_item(item_data: dict, current_user: User = Depends(get_current_user)):
    item_id = str(uuid.uuid4())
    item = {"id": item_id, "user_id": current_user.id, **item_data, "checked": False, "created_at": datetime.utcnow().isoformat()}
    await db.shopping_list.insert_one(item)
    item.pop("_id", None)  # Remove MongoDB's _id field if it exists
    return item

@api_router.put("/casa/shopping/{item_id}")
async def update_shopping_item(item_id: str, item_data: dict, current_user: User = Depends(get_current_user)):
    result = await db.shopping_list.update_one({"id": item_id, "user_id": current_user.id}, {"$set": item_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"message": "Item updated"}

@api_router.delete("/casa/shopping/{item_id}")
async def delete_shopping_item(item_id: str, current_user: User = Depends(get_current_user)):
    result = await db.shopping_list.delete_one({"id": item_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"message": "Item deleted"}


# ============ CATEGORIES ROUTES ============
@api_router.get("/casa/categories")
async def get_categories(current_user: User = Depends(get_current_user)):
    categories = await db.categories.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return categories

@api_router.post("/casa/categories")
async def create_category(name: str, current_user: User = Depends(get_current_user)):
    category_id = str(uuid.uuid4())
    category = {
        "id": category_id,
        "user_id": current_user.id,
        "name": name,
        "created_at": datetime.utcnow()
    }
    await db.categories.insert_one(category)
    category.pop("_id", None)
    return category

@api_router.delete("/casa/categories/{category_id}")
async def delete_category(category_id: str, current_user: User = Depends(get_current_user)):
    result = await db.categories.delete_one({"id": category_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"message": "Category deleted"}

# ============ ROOMS ROUTES ============
@api_router.get("/casa/rooms")
async def get_rooms(current_user: User = Depends(get_current_user)):
    rooms = await db.rooms.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return rooms

@api_router.post("/casa/rooms")
async def create_room(name: str, current_user: User = Depends(get_current_user)):
    room_id = str(uuid.uuid4())
    room = {
        "id": room_id,
        "user_id": current_user.id,
        "name": name,
        "created_at": datetime.utcnow()
    }
    await db.rooms.insert_one(room)
    room.pop("_id", None)
    return room

@api_router.delete("/casa/rooms/{room_id}")
async def delete_room(room_id: str, current_user: User = Depends(get_current_user)):
    result = await db.rooms.delete_one({"id": room_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Room not found")
    return {"message": "Room deleted"}

# ============ UNIFIED CALENDAR ROUTES ============
@api_router.get("/calendar/events")
async def get_all_calendar_events(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    current_user: User = Depends(get_current_user)
):
    """Get all events from all modules for the calendar"""
    all_events = []
    
    # Get regular events
    events = await db.events.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    for event in events:
        all_events.append({
            "id": event["id"],
            "title": event["title"],
            "date": event.get("date"),
            "time": event.get("time"),
            "type": "event",
            "module": "rotinas"
        })
    
    # Get workouts
    workouts = await db.workouts.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    for workout in workouts:
        if workout.get("completed_date"):
            all_events.append({
                "id": workout["id"],
                "title": f"Treino - {workout.get('day_of_week', 'N/A')}",
                "date": workout["completed_date"],
                "type": "workout",
                "module": "treinos",
                "completed": workout.get("completed", False)
            })
    
    # Get pet vaccines/vet visits
    pets = await db.pets.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    for pet in pets:
        for vaccine in pet.get("vaccines", []):
            if vaccine.get("next_date"):
                all_events.append({
                    "id": f"vaccine_{pet['id']}_{vaccine.get('name', 'vaccine')}",
                    "title": f"Vacina {vaccine.get('name', 'N/A')} - {pet.get('name', 'Pet')}",
                    "date": vaccine["next_date"],
                    "type": "vaccine",
                    "module": "pets"
                })
    
    # Get monthly bills
    bills = await db.monthly_bills.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    for bill in bills:
        all_events.append({
            "id": bill["id"],
            "title": f"Conta: {bill.get('name', 'N/A')}",
            "date": None,
            "due_day": bill.get("due_day"),
            "type": "bill",
            "module": "financas"
        })
    
    # Get trips
    trips = await db.trips.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    for trip in trips:
        all_events.append({
            "id": trip["id"],
            "title": f"Viagem: {trip.get('destination', 'N/A')}",
            "date": trip.get("start_date"),
            "end_date": trip.get("end_date"),
            "type": "trip",
            "module": "viagens"
        })
    
    return {"events": all_events}

# Import and setup module routes
import routes_modules
routes_modules.db = db
routes_modules.SECRET_KEY = SECRET_KEY

# Include all routes
app.include_router(api_router)
app.include_router(routes_modules.router, prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

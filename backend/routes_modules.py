# Routes for Events, Workouts, Pets, Finance, Health, Hobbies, Trips, Notebooks
from fastapi import APIRouter, Depends, HTTPException, Header
from models import *
from typing import List, Optional
import uuid
from datetime import datetime
import jwt

router = APIRouter()

# This will be injected from server.py
db = None
SECRET_KEY = None
ALGORITHM = "HS256"

async def get_current_user_from_token(authorization: str = Header(...)):
    """Extract and validate user from JWT token"""
    try:
        token = authorization.replace("Bearer ", "")
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))

# ============ EVENTS & APPOINTMENTS ROUTES ============
@router.get("/events")
async def get_events(current_user: User = Depends(get_current_user_from_token)):
    events = await db.events.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return events

@router.post("/events")
async def create_event(event_data: dict, current_user: User = Depends(get_current_user_from_token)):
    event_id = str(uuid.uuid4())
    event = {"id": event_id, "user_id": current_user.id, **event_data, "created_at": datetime.utcnow().isoformat()}
    await db.events.insert_one(event)
    event.pop("_id", None)  # Remove MongoDB's _id field if it exists
    event.pop("_id", None)  # Remove MongoDB's _id field if it exists
    return event

@router.put("/events/{event_id}")
async def update_event(event_id: str, event_data: dict, current_user: User = Depends(get_current_user_from_token)):
    result = await db.events.update_one({"id": event_id, "user_id": current_user.id}, {"$set": event_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"message": "Event updated"}

@router.delete("/events/{event_id}")
async def delete_event(event_id: str, current_user: User = Depends(get_current_user_from_token)):
    result = await db.events.delete_one({"id": event_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"message": "Event deleted"}

# ============ WORKOUTS ROUTES ============
@router.get("/workouts")
async def get_workouts(current_user: User = Depends(get_current_user_from_token)):
    workouts = await db.workouts.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return workouts

@router.post("/workouts")
async def create_workout(workout_data: dict, current_user: User = Depends(get_current_user_from_token)):
    workout_id = str(uuid.uuid4())
    workout = {"id": workout_id, "user_id": current_user.id, **workout_data, "created_at": datetime.utcnow().isoformat()}
    await db.workouts.insert_one(workout)
    workout.pop("_id", None)  # Remove MongoDB's _id field if it exists
    workout.pop("_id", None)  # Remove MongoDB's _id field if it exists
    return workout

@router.put("/workouts/{workout_id}")
async def update_workout(workout_id: str, workout_data: dict, current_user: User = Depends(get_current_user_from_token)):
    result = await db.workouts.update_one({"id": workout_id, "user_id": current_user.id}, {"$set": workout_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Workout not found")
    return {"message": "Workout updated"}

@router.delete("/workouts/{workout_id}")
async def delete_workout(workout_id: str, current_user: User = Depends(get_current_user_from_token)):
    result = await db.workouts.delete_one({"id": workout_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Workout not found")
    return {"message": "Workout deleted"}

@router.get("/exercises")
async def get_exercises():
    exercises = [
        {"id": "1", "name": "Supino Reto", "muscle_group": "Peito", "description": "Exercício para peitoral"},
        {"id": "2", "name": "Agachamento", "muscle_group": "Pernas", "description": "Exercício para pernas"},
        {"id": "3", "name": "Rosca Direta", "muscle_group": "Bíceps", "description": "Exercício para bíceps"},
        {"id": "4", "name": "Tríceps Testa", "muscle_group": "Tríceps", "description": "Exercício para tríceps"},
        {"id": "5", "name": "Desenvolvimento", "muscle_group": "Ombros", "description": "Exercício para ombros"},
        {"id": "6", "name": "Remada Curvada", "muscle_group": "Costas", "description": "Exercício para costas"},
        {"id": "7", "name": "Leg Press", "muscle_group": "Pernas", "description": "Exercício para pernas"},
        {"id": "8", "name": "Elevação Lateral", "muscle_group": "Ombros", "description": "Exercício para ombros"},
    ]
    return exercises

# ============ PETS ROUTES ============
@router.get("/pets")
async def get_pets(current_user: User = Depends(get_current_user_from_token)):
    pets = await db.pets.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return pets

@router.post("/pets")
async def create_pet(pet_data: dict, current_user: User = Depends(get_current_user_from_token)):
    pet_id = str(uuid.uuid4())
    pet = {"id": pet_id, "user_id": current_user.id, **pet_data, "created_at": datetime.utcnow().isoformat()}
    await db.pets.insert_one(pet)
    pet.pop("_id", None)  # Remove MongoDB's _id field if it exists
    return pet

@router.put("/pets/{pet_id}")
async def update_pet(pet_id: str, pet_data: dict, current_user: User = Depends(get_current_user_from_token)):
    result = await db.pets.update_one({"id": pet_id, "user_id": current_user.id}, {"$set": pet_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Pet not found")
    return {"message": "Pet updated"}

@router.delete("/pets/{pet_id}")
async def delete_pet(pet_id: str, current_user: User = Depends(get_current_user_from_token)):
    result = await db.pets.delete_one({"id": pet_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Pet not found")
    return {"message": "Pet deleted"}

# ============ FINANCE ROUTES ============
@router.get("/finance/accounts")
async def get_bank_accounts(current_user: User = Depends(get_current_user_from_token)):
    accounts = await db.bank_accounts.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return accounts

@router.post("/finance/accounts")
async def create_bank_account(account_data: dict, current_user: User = Depends(get_current_user_from_token)):
    account_id = str(uuid.uuid4())
    account = {"id": account_id, "user_id": current_user.id, **account_data, "created_at": datetime.utcnow().isoformat()}
    await db.bank_accounts.insert_one(account)
    account.pop("_id", None)  # Remove MongoDB's _id field if it exists
    return account

@router.get("/finance/transactions")
async def get_transactions(current_user: User = Depends(get_current_user_from_token)):
    transactions = await db.transactions.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return transactions

@router.post("/finance/transactions")
async def create_transaction(transaction_data: dict, current_user: User = Depends(get_current_user_from_token)):
    transaction_id = str(uuid.uuid4())
    transaction = {"id": transaction_id, "user_id": current_user.id, **transaction_data, "created_at": datetime.utcnow().isoformat()}
    await db.transactions.insert_one(transaction)
    transaction.pop("_id", None)  # Remove MongoDB's _id field if it exists
    
    if transaction_data["type"] == "income":
        await db.bank_accounts.update_one(
            {"id": transaction_data["account_id"]},
            {"$inc": {"balance": transaction_data["amount"]}}
        )
    else:
        await db.bank_accounts.update_one(
            {"id": transaction_data["account_id"]},
            {"$inc": {"balance": -transaction_data["amount"]}}
        )
    
    return transaction

@router.get("/finance/bills")
async def get_monthly_bills(current_user: User = Depends(get_current_user_from_token)):
    bills = await db.monthly_bills.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return bills

@router.post("/finance/bills")
async def create_monthly_bill(bill_data: dict, current_user: User = Depends(get_current_user_from_token)):
    bill_id = str(uuid.uuid4())
    bill = {"id": bill_id, "user_id": current_user.id, **bill_data, "created_at": datetime.utcnow().isoformat()}
    await db.monthly_bills.insert_one(bill)
    bill.pop("_id", None)  # Remove MongoDB's _id field if it exists
    return bill

@router.get("/finance/salary")
async def get_salary(current_user: User = Depends(get_current_user_from_token)):
    salary = await db.salaries.find_one({"user_id": current_user.id}, {"_id": 0})
    return salary if salary else None

@router.post("/finance/salary")
async def create_salary(salary_data: dict, current_user: User = Depends(get_current_user_from_token)):
    salary_id = str(uuid.uuid4())
    salary = {"id": salary_id, "user_id": current_user.id, **salary_data, "created_at": datetime.utcnow().isoformat()}
    await db.salaries.update_one({"user_id": current_user.id}, {"$set": salary}, upsert=True)
    return salary

# ============ HEALTH ROUTES ============
@router.get("/health/members")
async def get_family_members(current_user: User = Depends(get_current_user_from_token)):
    members = await db.family_members.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return members

@router.post("/health/members")
async def create_family_member(member_data: dict, current_user: User = Depends(get_current_user_from_token)):
    member_id = str(uuid.uuid4())
    member = {"id": member_id, "user_id": current_user.id, **member_data, "created_at": datetime.utcnow().isoformat()}
    await db.family_members.insert_one(member)
    member.pop("_id", None)  # Remove MongoDB's _id field if it exists
    return member

@router.put("/health/members/{member_id}")
async def update_family_member(member_id: str, member_data: dict, current_user: User = Depends(get_current_user_from_token)):
    result = await db.family_members.update_one({"id": member_id, "user_id": current_user.id}, {"$set": member_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Family member not found")
    return {"message": "Member updated"}

# ============ HOBBIES ROUTES ============
@router.get("/hobbies")
async def get_hobbies(current_user: User = Depends(get_current_user_from_token)):
    hobbies = await db.hobbies.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return hobbies

@router.post("/hobbies")
async def create_hobby(hobby_data: dict, current_user: User = Depends(get_current_user_from_token)):
    hobby_id = str(uuid.uuid4())
    hobby = {"id": hobby_id, "user_id": current_user.id, **hobby_data, "created_at": datetime.utcnow().isoformat()}
    await db.hobbies.insert_one(hobby)
    hobby.pop("_id", None)  # Remove MongoDB's _id field if it exists
    return hobby

@router.put("/hobbies/{hobby_id}")
async def update_hobby(hobby_id: str, hobby_data: dict, current_user: User = Depends(get_current_user_from_token)):
    result = await db.hobbies.update_one({"id": hobby_id, "user_id": current_user.id}, {"$set": hobby_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Hobby not found")
    return {"message": "Hobby updated"}

@router.delete("/hobbies/{hobby_id}")
async def delete_hobby(hobby_id: str, current_user: User = Depends(get_current_user_from_token)):
    result = await db.hobbies.delete_one({"id": hobby_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Hobby not found")
    return {"message": "Hobby deleted"}

# ============ TRIPS ROUTES ============
@router.get("/trips")
async def get_trips(current_user: User = Depends(get_current_user_from_token)):
    trips = await db.trips.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return trips

@router.post("/trips")
async def create_trip(trip_data: dict, current_user: User = Depends(get_current_user_from_token)):
    trip_id = str(uuid.uuid4())
    trip = {"id": trip_id, "user_id": current_user.id, **trip_data, "created_at": datetime.utcnow().isoformat()}
    await db.trips.insert_one(trip)
    trip.pop("_id", None)  # Remove MongoDB's _id field if it exists
    return trip

@router.put("/trips/{trip_id}")
async def update_trip(trip_id: str, trip_data: dict, current_user: User = Depends(get_current_user_from_token)):
    result = await db.trips.update_one({"id": trip_id, "user_id": current_user.id}, {"$set": trip_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Trip not found")
    return {"message": "Trip updated"}

@router.delete("/trips/{trip_id}")
async def delete_trip(trip_id: str, current_user: User = Depends(get_current_user_from_token)):
    result = await db.trips.delete_one({"id": trip_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Trip not found")
    return {"message": "Trip deleted"}

# ============ NOTEBOOKS ROUTES ============
@router.get("/notebooks")
async def get_notebooks(current_user: User = Depends(get_current_user_from_token)):
    notebooks = await db.notebooks.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    return notebooks

@router.post("/notebooks")
async def create_notebook(notebook_data: dict, current_user: User = Depends(get_current_user_from_token)):
    notebook_id = str(uuid.uuid4())
    notebook = {"id": notebook_id, "user_id": current_user.id, **notebook_data, "created_at": datetime.utcnow().isoformat(), "updated_at": datetime.utcnow().isoformat()}
    await db.notebooks.insert_one(notebook)
    notebook.pop("_id", None)  # Remove MongoDB's _id field if it exists
    return notebook

@router.put("/notebooks/{notebook_id}")
async def update_notebook(notebook_id: str, notebook_data: dict, current_user: User = Depends(get_current_user_from_token)):
    notebook_data["updated_at"] = datetime.utcnow().isoformat()
    result = await db.notebooks.update_one({"id": notebook_id, "user_id": current_user.id}, {"$set": notebook_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Notebook not found")
    return {"message": "Notebook updated"}

@router.delete("/notebooks/{notebook_id}")
async def delete_notebook(notebook_id: str, current_user: User = Depends(get_current_user_from_token)):
    result = await db.notebooks.delete_one({"id": notebook_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Notebook not found")
    return {"message": "Notebook deleted"}

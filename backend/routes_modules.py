# Routes for Events, Workouts, Pets, Finance, Health, Hobbies, Trips, Notebooks
from fastapi import APIRouter, Depends, HTTPException
from models import *
from typing import List
import uuid
from datetime import datetime

router = APIRouter()

# This will be injected from server.py
db = None
_get_current_user = None

# Helper to get current user
async def get_current_user_dep(user = Depends(lambda: _get_current_user)):
    return await user

# ============ EVENTS & APPOINTMENTS ROUTES ============
@router.get("/events", response_model=List[Event])
async def get_events(current_user: User = Depends(get_current_user_dep)):
    events = await db.events.find({"user_id": current_user.id}).to_list(1000)
    return [Event(**event) for event in events]

@router.post("/events", response_model=Event)
async def create_event(event_data: dict, current_user: User = Depends(get_current_user_dep)):
    event_id = str(uuid.uuid4())
    event = {"id": event_id, "user_id": current_user.id, **event_data, "created_at": datetime.utcnow().isoformat()}
    await db.events.insert_one(event)
    return Event(**event)

@router.put("/events/{event_id}")
async def update_event(event_id: str, event_data: dict, current_user: User = Depends(get_current_user_dep)):
    result = await db.events.update_one({"id": event_id, "user_id": current_user.id}, {"$set": event_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"message": "Event updated"}

@router.delete("/events/{event_id}")
async def delete_event(event_id: str, current_user: User = Depends(get_current_user_dep)):
    result = await db.events.delete_one({"id": event_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"message": "Event deleted"}

# ============ WORKOUTS ROUTES ============
@router.get("/workouts", response_model=List[Workout])
async def get_workouts(current_user: User = Depends(get_current_user_dep)):
    workouts = await db.workouts.find({"user_id": current_user.id}).to_list(1000)
    return [Workout(**workout) for workout in workouts]

@router.post("/workouts", response_model=Workout)
async def create_workout(workout_data: dict, current_user: User = Depends(get_current_user_dep)):
    workout_id = str(uuid.uuid4())
    workout = {"id": workout_id, "user_id": current_user.id, **workout_data, "created_at": datetime.utcnow().isoformat()}
    await db.workouts.insert_one(workout)
    return Workout(**workout)

@router.put("/workouts/{workout_id}")
async def update_workout(workout_id: str, workout_data: dict, current_user: User = Depends(get_current_user_dep)):
    result = await db.workouts.update_one({"id": workout_id, "user_id": current_user.id}, {"$set": workout_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Workout not found")
    return {"message": "Workout updated"}

@router.delete("/workouts/{workout_id}")
async def delete_workout(workout_id: str, current_user: User = Depends(get_current_user_dep)):
    result = await db.workouts.delete_one({"id": workout_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Workout not found")
    return {"message": "Workout deleted"}

@router.get("/exercises", response_model=List[Exercise])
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
    return [Exercise(**ex) for ex in exercises]

# ============ PETS ROUTES ============
@router.get("/pets", response_model=List[Pet])
async def get_pets(current_user: User = Depends(get_current_user_dep)):
    pets = await db.pets.find({"user_id": current_user.id}).to_list(1000)
    return [Pet(**pet) for pet in pets]

@router.post("/pets", response_model=Pet)
async def create_pet(pet_data: dict, current_user: User = Depends(get_current_user_dep)):
    pet_id = str(uuid.uuid4())
    pet = {"id": pet_id, "user_id": current_user.id, **pet_data, "created_at": datetime.utcnow().isoformat()}
    await db.pets.insert_one(pet)
    return Pet(**pet)

@router.put("/pets/{pet_id}")
async def update_pet(pet_id: str, pet_data: dict, current_user: User = Depends(get_current_user_dep)):
    result = await db.pets.update_one({"id": pet_id, "user_id": current_user.id}, {"$set": pet_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Pet not found")
    return {"message": "Pet updated"}

@router.delete("/pets/{pet_id}")
async def delete_pet(pet_id: str, current_user: User = Depends(get_current_user_dep)):
    result = await db.pets.delete_one({"id": pet_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Pet not found")
    return {"message": "Pet deleted"}

# ============ FINANCE ROUTES ============
@router.get("/finance/accounts", response_model=List[BankAccount])
async def get_bank_accounts(current_user: User = Depends(get_current_user_dep)):
    accounts = await db.bank_accounts.find({"user_id": current_user.id}).to_list(1000)
    return [BankAccount(**acc) for acc in accounts]

@router.post("/finance/accounts", response_model=BankAccount)
async def create_bank_account(account_data: dict, current_user: User = Depends(get_current_user_dep)):
    account_id = str(uuid.uuid4())
    account = {"id": account_id, "user_id": current_user.id, **account_data, "created_at": datetime.utcnow().isoformat()}
    await db.bank_accounts.insert_one(account)
    return BankAccount(**account)

@router.get("/finance/transactions", response_model=List[Transaction])
async def get_transactions(current_user: User = Depends(get_current_user_dep)):
    transactions = await db.transactions.find({"user_id": current_user.id}).to_list(1000)
    return [Transaction(**t) for t in transactions]

@router.post("/finance/transactions", response_model=Transaction)
async def create_transaction(transaction_data: dict, current_user: User = Depends(get_current_user_dep)):
    transaction_id = str(uuid.uuid4())
    transaction = {"id": transaction_id, "user_id": current_user.id, **transaction_data, "created_at": datetime.utcnow().isoformat()}
    await db.transactions.insert_one(transaction)
    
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
    
    return Transaction(**transaction)

@router.get("/finance/bills", response_model=List[MonthlyBill])
async def get_monthly_bills(current_user: User = Depends(get_current_user_dep)):
    bills = await db.monthly_bills.find({"user_id": current_user.id}).to_list(1000)
    return [MonthlyBill(**bill) for bill in bills]

@router.post("/finance/bills", response_model=MonthlyBill)
async def create_monthly_bill(bill_data: dict, current_user: User = Depends(get_current_user_dep)):
    bill_id = str(uuid.uuid4())
    bill = {"id": bill_id, "user_id": current_user.id, **bill_data, "created_at": datetime.utcnow().isoformat()}
    await db.monthly_bills.insert_one(bill)
    return MonthlyBill(**bill)

@router.get("/finance/salary")
async def get_salary(current_user: User = Depends(get_current_user_dep)):
    salary = await db.salaries.find_one({"user_id": current_user.id})
    return salary if salary else None

@router.post("/finance/salary", response_model=Salary)
async def create_salary(salary_data: dict, current_user: User = Depends(get_current_user_dep)):
    salary_id = str(uuid.uuid4())
    salary = {"id": salary_id, "user_id": current_user.id, **salary_data, "created_at": datetime.utcnow().isoformat()}
    await db.salaries.update_one({"user_id": current_user.id}, {"$set": salary}, upsert=True)
    return Salary(**salary)

# ============ HEALTH ROUTES ============
@router.get("/health/members", response_model=List[FamilyMember])
async def get_family_members(current_user: User = Depends(get_current_user_dep)):
    members = await db.family_members.find({"user_id": current_user.id}).to_list(1000)
    return [FamilyMember(**member) for member in members]

@router.post("/health/members", response_model=FamilyMember)
async def create_family_member(member_data: dict, current_user: User = Depends(get_current_user_dep)):
    member_id = str(uuid.uuid4())
    member = {"id": member_id, "user_id": current_user.id, **member_data, "created_at": datetime.utcnow().isoformat()}
    await db.family_members.insert_one(member)
    return FamilyMember(**member)

@router.put("/health/members/{member_id}")
async def update_family_member(member_id: str, member_data: dict, current_user: User = Depends(get_current_user_dep)):
    result = await db.family_members.update_one({"id": member_id, "user_id": current_user.id}, {"$set": member_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Family member not found")
    return {"message": "Member updated"}

# ============ HOBBIES ROUTES ============
@router.get("/hobbies", response_model=List[Hobby])
async def get_hobbies(current_user: User = Depends(get_current_user_dep)):
    hobbies = await db.hobbies.find({"user_id": current_user.id}).to_list(1000)
    return [Hobby(**hobby) for hobby in hobbies]

@router.post("/hobbies", response_model=Hobby)
async def create_hobby(hobby_data: dict, current_user: User = Depends(get_current_user_dep)):
    hobby_id = str(uuid.uuid4())
    hobby = {"id": hobby_id, "user_id": current_user.id, **hobby_data, "created_at": datetime.utcnow().isoformat()}
    await db.hobbies.insert_one(hobby)
    return Hobby(**hobby)

@router.put("/hobbies/{hobby_id}")
async def update_hobby(hobby_id: str, hobby_data: dict, current_user: User = Depends(get_current_user_dep)):
    result = await db.hobbies.update_one({"id": hobby_id, "user_id": current_user.id}, {"$set": hobby_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Hobby not found")
    return {"message": "Hobby updated"}

@router.delete("/hobbies/{hobby_id}")
async def delete_hobby(hobby_id: str, current_user: User = Depends(get_current_user_dep)):
    result = await db.hobbies.delete_one({"id": hobby_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Hobby not found")
    return {"message": "Hobby deleted"}

# ============ TRIPS ROUTES ============
@router.get("/trips", response_model=List[Trip])
async def get_trips(current_user: User = Depends(get_current_user_dep)):
    trips = await db.trips.find({"user_id": current_user.id}).to_list(1000)
    return [Trip(**trip) for trip in trips]

@router.post("/trips", response_model=Trip)
async def create_trip(trip_data: dict, current_user: User = Depends(get_current_user_dep)):
    trip_id = str(uuid.uuid4())
    trip = {"id": trip_id, "user_id": current_user.id, **trip_data, "created_at": datetime.utcnow().isoformat()}
    await db.trips.insert_one(trip)
    return Trip(**trip)

@router.put("/trips/{trip_id}")
async def update_trip(trip_id: str, trip_data: dict, current_user: User = Depends(get_current_user_dep)):
    result = await db.trips.update_one({"id": trip_id, "user_id": current_user.id}, {"$set": trip_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Trip not found")
    return {"message": "Trip updated"}

@router.delete("/trips/{trip_id}")
async def delete_trip(trip_id: str, current_user: User = Depends(get_current_user_dep)):
    result = await db.trips.delete_one({"id": trip_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Trip not found")
    return {"message": "Trip deleted"}

# ============ NOTEBOOKS ROUTES ============
@router.get("/notebooks", response_model=List[Notebook])
async def get_notebooks(current_user: User = Depends(get_current_user_dep)):
    notebooks = await db.notebooks.find({"user_id": current_user.id}).to_list(1000)
    return [Notebook(**notebook) for notebook in notebooks]

@router.post("/notebooks", response_model=Notebook)
async def create_notebook(notebook_data: dict, current_user: User = Depends(get_current_user_dep)):
    notebook_id = str(uuid.uuid4())
    notebook = {"id": notebook_id, "user_id": current_user.id, **notebook_data, "created_at": datetime.utcnow().isoformat(), "updated_at": datetime.utcnow().isoformat()}
    await db.notebooks.insert_one(notebook)
    return Notebook(**notebook)

@router.put("/notebooks/{notebook_id}")
async def update_notebook(notebook_id: str, notebook_data: dict, current_user: User = Depends(get_current_user_dep)):
    notebook_data["updated_at"] = datetime.utcnow().isoformat()
    result = await db.notebooks.update_one({"id": notebook_id, "user_id": current_user.id}, {"$set": notebook_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Notebook not found")
    return {"message": "Notebook updated"}

@router.delete("/notebooks/{notebook_id}")
async def delete_notebook(notebook_id: str, current_user: User = Depends(get_current_user_dep)):
    result = await db.notebooks.delete_one({"id": notebook_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Notebook not found")
    return {"message": "Notebook deleted"}

# ============ UNIFIED CALENDAR ROUTES ============
@router.get("/calendar/events")
async def get_all_calendar_events(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    current_user: User = Depends(get_current_user_dep)
):
    """Get all events from all modules for the calendar"""
    all_events = []
    
    # Get regular events
    events = await db.events.find({"user_id": current_user.id}).to_list(1000)
    for event in events:
        all_events.append({
            "id": event["id"],
            "title": event["title"],
            "date": event["date"],
            "type": "event",
            "module": "rotinas"
        })
    
    # Get workouts
    workouts = await db.workouts.find({"user_id": current_user.id}).to_list(1000)
    for workout in workouts:
        if workout.get("completed_date"):
            all_events.append({
                "id": workout["id"],
                "title": f"Treino - {workout['day_of_week']}",
                "date": workout["completed_date"],
                "type": "workout",
                "module": "treinos",
                "completed": workout.get("completed", False)
            })
    
    # Get pet vaccines/vet visits
    pets = await db.pets.find({"user_id": current_user.id}).to_list(1000)
    for pet in pets:
        for vaccine in pet.get("vaccines", []):
            if vaccine.get("next_date"):
                all_events.append({
                    "id": f"vaccine_{pet['id']}_{vaccine['name']}",
                    "title": f"Vacina {vaccine['name']} - {pet['name']}",
                    "date": vaccine["next_date"],
                    "type": "vaccine",
                    "module": "pets"
                })
    
    # Get monthly bills
    bills = await db.monthly_bills.find({"user_id": current_user.id}).to_list(1000)
    for bill in bills:
        all_events.append({
            "id": bill["id"],
            "title": f"Conta: {bill['name']}",
            "date": None,
            "due_day": bill["due_day"],
            "type": "bill",
            "module": "financas"
        })
    
    # Get trips
    trips = await db.trips.find({"user_id": current_user.id}).to_list(1000)
    for trip in trips:
        all_events.append({
            "id": trip["id"],
            "title": f"Viagem: {trip['destination']}",
            "date": trip["start_date"],
            "end_date": trip["end_date"],
            "type": "trip",
            "module": "viagens"
        })
    
    return {"events": all_events}

from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

# Enums
class UserRole(str, Enum):
    ADMIN = "admin"
    VIP = "vip"
    FREE = "free"

class PetSpecies(str, Enum):
    DOG = "dog"
    CAT = "cat"
    BIRD = "bird"
    REPTILE = "reptile"
    AMPHIBIAN = "amphibian"

class TripStatus(str, Enum):
    UPCOMING = "upcoming"
    COMPLETED = "completed"

class HobbyStatus(str, Enum):
    WANT_TO = "want_to"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    ABANDONED = "abandoned"

# User Models
class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: UserRole = UserRole.FREE
    active_modules: List[str] = []
    accent_color: str = "#007AFF"

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

# Casa (Home) Models
class Category(BaseModel):
    id: str
    user_id: str
    name: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Room(BaseModel):
    id: str
    user_id: str
    name: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class StockItem(BaseModel):
    id: str
    user_id: str
    name: str
    quantity: int
    expiration_date: Optional[datetime] = None
    category: Optional[str] = None
    room: Optional[str] = None
    barcode: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ShoppingListItem(BaseModel):
    id: str
    user_id: str
    name: str
    quantity: int = 1
    category: Optional[str] = None
    checked: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Rotinas e Compromissos Models
class EventRecurrence(BaseModel):
    enabled: bool = False
    frequency: Optional[str] = None  # daily, weekly, monthly, yearly
    interval: Optional[int] = 1
    end_date: Optional[datetime] = None

class Event(BaseModel):
    id: str
    user_id: str
    title: str
    description: Optional[str] = None
    event_type: str  # appointment, birthday
    date: datetime
    time: Optional[str] = None
    location: Optional[str] = None
    recurrence: Optional[EventRecurrence] = None
    reminders: List[int] = []  # minutes before
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Treinos Models
class Exercise(BaseModel):
    id: str
    name: str
    muscle_group: str
    description: Optional[str] = None
    gif_url: Optional[str] = None

class WorkoutExercise(BaseModel):
    exercise_id: str
    exercise_name: str
    sets: int
    reps: int
    weight: Optional[float] = None
    notes: Optional[str] = None

class Workout(BaseModel):
    id: str
    user_id: str
    day_of_week: str  # monday, tuesday, etc.
    exercises: List[WorkoutExercise] = []
    completed: bool = False
    completed_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Pets Models
class Vaccine(BaseModel):
    name: str
    date_taken: datetime
    next_date: Optional[datetime] = None
    notes: Optional[str] = None

class VetVisit(BaseModel):
    date: datetime
    reason: str
    vet_name: Optional[str] = None
    diagnosis: Optional[str] = None
    notes: Optional[str] = None

class Medication(BaseModel):
    name: str
    brand: Optional[str] = None
    frequency: str
    start_date: datetime
    end_date: Optional[datetime] = None
    notes: Optional[str] = None

class Pet(BaseModel):
    id: str
    user_id: str
    name: str
    species: PetSpecies
    breed: Optional[str] = None
    birth_date: datetime
    weight_history: List[Dict[str, Any]] = []  # [{date: datetime, weight: float}]
    photo: Optional[str] = None  # base64
    gallery: List[str] = []  # base64 images
    vaccines: List[Vaccine] = []
    vet_visits: List[VetVisit] = []
    medications: List[Medication] = []
    vet_contacts: List[Dict[str, str]] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Finanças Models
class BankAccount(BaseModel):
    id: str
    user_id: str
    name: str
    balance: float = 0.0
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Transaction(BaseModel):
    id: str
    user_id: str
    account_id: str
    amount: float
    category: str
    description: Optional[str] = None
    date: datetime
    type: str  # income, expense
    created_at: datetime = Field(default_factory=datetime.utcnow)

class MonthlyBill(BaseModel):
    id: str
    user_id: str
    name: str
    amount: float
    due_day: int  # day of month
    category: str
    auto_pay: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

class Salary(BaseModel):
    id: str
    user_id: str
    amount: float
    pay_day: int  # day of month
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Saúde Models
class HealthMeasurement(BaseModel):
    date: datetime
    weight: Optional[float] = None
    height: Optional[float] = None
    measurements: Optional[Dict[str, float]] = None  # chest, waist, hips, etc.

class FamilyMember(BaseModel):
    id: str
    user_id: str
    name: str
    relationship: str
    birth_date: datetime
    blood_type: Optional[str] = None
    allergies: List[str] = []
    vaccines: List[Vaccine] = []
    medications: List[Medication] = []
    measurements: List[HealthMeasurement] = []
    medical_history: List[Dict[str, Any]] = []
    exams: List[Dict[str, Any]] = []
    progress_photos: List[str] = []  # base64
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Hobbies Models
class Hobby(BaseModel):
    id: str
    user_id: str
    name: str
    type: str  # movie, series, book, game, podcast, etc.
    status: HobbyStatus = HobbyStatus.WANT_TO
    rating: Optional[int] = None  # 1-5 stars
    tags: List[str] = []
    genres: List[str] = []
    review: Optional[str] = None
    time_spent: Optional[int] = None  # minutes
    progress: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Viagens Models
class TripExpense(BaseModel):
    description: str
    amount: float
    currency: str  # USD, EUR, BRL
    date: datetime
    category: str

class TripItinerary(BaseModel):
    date: datetime
    description: str
    location: Optional[str] = None

class TripRating(BaseModel):
    gastronomy: int  # 1-5
    accommodation: int  # 1-5
    tours: int  # 1-5
    transport: int  # 1-5
    value: int  # 1-5

class Trip(BaseModel):
    id: str
    user_id: str
    destination: str
    country: str
    start_date: datetime
    end_date: datetime
    status: TripStatus = TripStatus.UPCOMING
    itineraries: List[TripItinerary] = []
    expenses: List[TripExpense] = []
    photos: List[str] = []  # base64
    diary: Optional[str] = None
    rating: Optional[TripRating] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Caderno Models
class NotePage(BaseModel):
    id: str
    content: str
    content_blocks: List[Dict[str, Any]] = []
    tags: List[str] = []
    attachments: List[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class NoteSection(BaseModel):
    id: str
    name: str
    pages: List[NotePage] = []

class Notebook(BaseModel):
    id: str
    user_id: str
    name: str
    color: Optional[str] = None
    sections: List[NoteSection] = []
    tags: List[str] = []
    is_favorite: bool = False
    is_locked: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

# Admin Models
class UserManagement(BaseModel):
    id: str
    name: str
    email: str
    role: UserRole
    created_at: datetime
    active_modules: List[str]

# App Config
class AppConfig(BaseModel):
    user_id: str
    logo: Optional[str] = None  # base64 - only admin can change
    accent_color: str = "#007AFF"

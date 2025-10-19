export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'vip' | 'free';
  active_modules: string[];
  accent_color: string;
  created_at: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export interface Module {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
}

// Casa
export interface StockItem {
  id: string;
  user_id: string;
  name: string;
  quantity: number;
  expiration_date?: string;
  category?: string;
  barcode?: string;
  created_at: string;
}

export interface ShoppingListItem {
  id: string;
  user_id: string;
  name: string;
  category?: string;
  checked: boolean;
  created_at: string;
}

// Events
export interface Event {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  event_type: 'appointment' | 'birthday';
  date: string;
  time?: string;
  location?: string;
  recurrence?: any;
  reminders: number[];
  created_at: string;
}

// Workouts
export interface Exercise {
  id: string;
  name: string;
  muscle_group: string;
  description?: string;
  gif_url?: string;
}

export interface WorkoutExercise {
  exercise_id: string;
  exercise_name: string;
  sets: number;
  reps: number;
  weight?: number;
  notes?: string;
}

export interface Workout {
  id: string;
  user_id: string;
  day_of_week: string;
  exercises: WorkoutExercise[];
  completed: boolean;
  completed_date?: string;
  created_at: string;
}

// Pets
export interface Pet {
  id: string;
  user_id: string;
  name: string;
  species: 'dog' | 'cat' | 'bird' | 'reptile' | 'amphibian';
  breed?: string;
  birth_date: string;
  weight_history: Array<{date: string; weight: number}>;
  photo?: string;
  gallery: string[];
  vaccines: any[];
  vet_visits: any[];
  medications: any[];
  vet_contacts: any[];
  created_at: string;
}

// Finance
export interface BankAccount {
  id: string;
  user_id: string;
  name: string;
  balance: number;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  account_id: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
  type: 'income' | 'expense';
  created_at: string;
}

export interface MonthlyBill {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  due_day: number;
  category: string;
  auto_pay: boolean;
  created_at: string;
}

// Health
export interface FamilyMember {
  id: string;
  user_id: string;
  name: string;
  relationship: string;
  birth_date: string;
  blood_type?: string;
  allergies: string[];
  vaccines: any[];
  medications: any[];
  measurements: any[];
  medical_history: any[];
  exams: any[];
  progress_photos: string[];
  created_at: string;
}

// Hobbies
export interface Hobby {
  id: string;
  user_id: string;
  name: string;
  type: string;
  status: 'want_to' | 'in_progress' | 'completed' | 'abandoned';
  rating?: number;
  tags: string[];
  genres: string[];
  review?: string;
  time_spent?: number;
  progress?: string;
  created_at: string;
}

// Trips
export interface Trip {
  id: string;
  user_id: string;
  destination: string;
  country: string;
  start_date: string;
  end_date: string;
  status: 'upcoming' | 'completed';
  itineraries: any[];
  expenses: any[];
  photos: string[];
  diary?: string;
  rating?: any;
  created_at: string;
}

// Notebooks
export interface Notebook {
  id: string;
  user_id: string;
  name: string;
  color?: string;
  sections: any[];
  tags: string[];
  is_favorite: boolean;
  is_locked: boolean;
  created_at: string;
  updated_at: string;
}
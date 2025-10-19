#!/usr/bin/env python3
"""
Backend API Testing Script for Minha Vida App
Tests authentication and all module APIs to identify dependency injection issues
"""

import requests
import json
import sys
from datetime import datetime, timedelta

# Use the production URL from frontend .env
BASE_URL = "https://vida-organizer.preview.emergentagent.com/api"

class BackendTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.token = None
        self.user_id = None
        self.test_results = {
            "auth": {"passed": 0, "failed": 0, "errors": []},
            "events": {"passed": 0, "failed": 0, "errors": []},
            "stock": {"passed": 0, "failed": 0, "errors": []},
            "workouts": {"passed": 0, "failed": 0, "errors": []},
            "pets": {"passed": 0, "failed": 0, "errors": []},
            "finance": {"passed": 0, "failed": 0, "errors": []},
            "health": {"passed": 0, "failed": 0, "errors": []},
            "hobbies": {"passed": 0, "failed": 0, "errors": []},
            "trips": {"passed": 0, "failed": 0, "errors": []},
            "notebooks": {"passed": 0, "failed": 0, "errors": []}
        }

    def log_result(self, module, success, message, response=None):
        """Log test result"""
        if success:
            self.test_results[module]["passed"] += 1
            print(f"✅ {module.upper()}: {message}")
        else:
            self.test_results[module]["failed"] += 1
            error_detail = f"{message}"
            if response:
                try:
                    error_detail += f" - Status: {response.status_code}, Response: {response.text[:200]}"
                except:
                    error_detail += f" - Status: {response.status_code}"
            self.test_results[module]["errors"].append(error_detail)
            print(f"❌ {module.upper()}: {error_detail}")

    def test_auth_register(self):
        """Test user registration"""
        print("\n=== TESTING AUTHENTICATION ===")
        
        # Test user registration
        register_data = {
            "email": "testuser@example.com",
            "name": "Test User",
            "password": "TestPassword123"
        }
        
        try:
            response = requests.post(f"{self.base_url}/auth/register", json=register_data)
            if response.status_code == 200:
                data = response.json()
                self.token = data.get("access_token")
                self.user_id = data.get("user", {}).get("id")
                self.log_result("auth", True, "User registration successful")
                return True
            else:
                self.log_result("auth", False, "User registration failed", response)
                return False
        except Exception as e:
            self.log_result("auth", False, f"Registration exception: {str(e)}")
            return False

    def test_auth_login(self):
        """Test user login with admin credentials"""
        login_data = {
            "email": "gabriel.sanfilippo@hotmail.com",
            "password": "Gabriel123"
        }
        
        try:
            response = requests.post(f"{self.base_url}/auth/login", json=login_data)
            if response.status_code == 200:
                data = response.json()
                self.token = data.get("access_token")
                self.user_id = data.get("user", {}).get("id")
                self.log_result("auth", True, "Admin login successful")
                return True
            else:
                self.log_result("auth", False, "Admin login failed", response)
                return False
        except Exception as e:
            self.log_result("auth", False, f"Login exception: {str(e)}")
            return False

    def test_auth_me(self):
        """Test get current user"""
        if not self.token:
            self.log_result("auth", False, "No token available for /auth/me test")
            return False
            
        headers = {"Authorization": f"Bearer {self.token}"}
        
        try:
            response = requests.get(f"{self.base_url}/auth/me", headers=headers)
            if response.status_code == 200:
                self.log_result("auth", True, "Get current user successful")
                return True
            else:
                self.log_result("auth", False, "Get current user failed", response)
                return False
        except Exception as e:
            self.log_result("auth", False, f"Auth/me exception: {str(e)}")
            return False

    def test_events_api(self):
        """Test Events API CRUD operations"""
        print("\n=== TESTING EVENTS API ===")
        
        if not self.token:
            self.log_result("events", False, "No token available for events test")
            return
            
        headers = {"Authorization": f"Bearer {self.token}"}
        
        # Test GET events
        try:
            response = requests.get(f"{self.base_url}/events", headers=headers)
            if response.status_code == 200:
                self.log_result("events", True, "GET events successful")
            else:
                self.log_result("events", False, "GET events failed", response)
        except Exception as e:
            self.log_result("events", False, f"GET events exception: {str(e)}")
        
        # Test POST events
        event_data = {
            "title": "Test Event",
            "description": "Testing event creation",
            "event_type": "appointment",
            "date": "2025-01-15T10:00:00"
        }
        
        try:
            response = requests.post(f"{self.base_url}/events", json=event_data, headers=headers)
            if response.status_code == 200:
                self.log_result("events", True, "POST events successful")
                # Store event ID for update/delete tests
                event_id = response.json().get("id")
                if event_id:
                    self.test_event_update_delete(event_id, headers)
            else:
                print(f"DEBUG - POST events response: {response.status_code} - {response.text}")
                self.log_result("events", False, "POST events failed", response)
        except Exception as e:
            self.log_result("events", False, f"POST events exception: {str(e)}")

    def test_event_update_delete(self, event_id, headers):
        """Test event update and delete"""
        # Test PUT event
        update_data = {"title": "Updated Test Event"}
        try:
            response = requests.put(f"{self.base_url}/events/{event_id}", json=update_data, headers=headers)
            if response.status_code == 200:
                self.log_result("events", True, "PUT event successful")
            else:
                self.log_result("events", False, "PUT event failed", response)
        except Exception as e:
            self.log_result("events", False, f"PUT event exception: {str(e)}")
        
        # Test DELETE event
        try:
            response = requests.delete(f"{self.base_url}/events/{event_id}", headers=headers)
            if response.status_code == 200:
                self.log_result("events", True, "DELETE event successful")
            else:
                self.log_result("events", False, "DELETE event failed", response)
        except Exception as e:
            self.log_result("events", False, f"DELETE event exception: {str(e)}")

    def test_stock_api(self):
        """Test Stock Items API"""
        print("\n=== TESTING STOCK API ===")
        
        if not self.token:
            self.log_result("stock", False, "No token available for stock test")
            return
            
        headers = {"Authorization": f"Bearer {self.token}"}
        
        # Test GET stock
        try:
            response = requests.get(f"{self.base_url}/casa/stock", headers=headers)
            if response.status_code == 200:
                self.log_result("stock", True, "GET stock successful")
            else:
                self.log_result("stock", False, "GET stock failed", response)
        except Exception as e:
            self.log_result("stock", False, f"GET stock exception: {str(e)}")
        
        # Test POST stock
        stock_data = {
            "name": "Test Item",
            "quantity": 5,
            "category": "Food"
        }
        
        try:
            response = requests.post(f"{self.base_url}/casa/stock", json=stock_data, headers=headers)
            if response.status_code == 200:
                self.log_result("stock", True, "POST stock successful")
                # Store item ID for update/delete tests
                item_id = response.json().get("id")
                if item_id:
                    self.test_stock_update_delete(item_id, headers)
            else:
                self.log_result("stock", False, "POST stock failed", response)
        except Exception as e:
            self.log_result("stock", False, f"POST stock exception: {str(e)}")

    def test_stock_update_delete(self, item_id, headers):
        """Test stock update and delete"""
        # Test PUT stock
        update_data = {"quantity": 10}
        try:
            response = requests.put(f"{self.base_url}/casa/stock/{item_id}", json=update_data, headers=headers)
            if response.status_code == 200:
                self.log_result("stock", True, "PUT stock successful")
            else:
                self.log_result("stock", False, "PUT stock failed", response)
        except Exception as e:
            self.log_result("stock", False, f"PUT stock exception: {str(e)}")
        
        # Test DELETE stock
        try:
            response = requests.delete(f"{self.base_url}/casa/stock/{item_id}", headers=headers)
            if response.status_code == 200:
                self.log_result("stock", True, "DELETE stock successful")
            else:
                self.log_result("stock", False, "DELETE stock failed", response)
        except Exception as e:
            self.log_result("stock", False, f"DELETE stock exception: {str(e)}")

    def test_workouts_api(self):
        """Test Workouts API"""
        print("\n=== TESTING WORKOUTS API ===")
        
        if not self.token:
            self.log_result("workouts", False, "No token available for workouts test")
            return
            
        headers = {"Authorization": f"Bearer {self.token}"}
        
        # Test GET workouts
        try:
            response = requests.get(f"{self.base_url}/workouts", headers=headers)
            if response.status_code == 200:
                self.log_result("workouts", True, "GET workouts successful")
            else:
                self.log_result("workouts", False, "GET workouts failed", response)
        except Exception as e:
            self.log_result("workouts", False, f"GET workouts exception: {str(e)}")
        
        # Test POST workouts
        workout_data = {
            "day_of_week": "monday",
            "exercises": [
                {
                    "exercise_id": "1",
                    "exercise_name": "Supino Reto",
                    "sets": 3,
                    "reps": 12,
                    "weight": 80.0
                }
            ]
        }
        
        try:
            response = requests.post(f"{self.base_url}/workouts", json=workout_data, headers=headers)
            if response.status_code == 200:
                self.log_result("workouts", True, "POST workouts successful")
            else:
                self.log_result("workouts", False, "POST workouts failed", response)
        except Exception as e:
            self.log_result("workouts", False, f"POST workouts exception: {str(e)}")

    def test_pets_api(self):
        """Test Pets API"""
        print("\n=== TESTING PETS API ===")
        
        if not self.token:
            self.log_result("pets", False, "No token available for pets test")
            return
            
        headers = {"Authorization": f"Bearer {self.token}"}
        
        # Test GET pets
        try:
            response = requests.get(f"{self.base_url}/pets", headers=headers)
            if response.status_code == 200:
                self.log_result("pets", True, "GET pets successful")
            else:
                self.log_result("pets", False, "GET pets failed", response)
        except Exception as e:
            self.log_result("pets", False, f"GET pets exception: {str(e)}")
        
        # Test POST pets
        pet_data = {
            "name": "Test Pet",
            "species": "dog",
            "breed": "Golden Retriever",
            "birth_date": "2020-01-15T00:00:00"
        }
        
        try:
            response = requests.post(f"{self.base_url}/pets", json=pet_data, headers=headers)
            if response.status_code == 200:
                self.log_result("pets", True, "POST pets successful")
            else:
                self.log_result("pets", False, "POST pets failed", response)
        except Exception as e:
            self.log_result("pets", False, f"POST pets exception: {str(e)}")

    def test_finance_api(self):
        """Test Finance API"""
        print("\n=== TESTING FINANCE API ===")
        
        if not self.token:
            self.log_result("finance", False, "No token available for finance test")
            return
            
        headers = {"Authorization": f"Bearer {self.token}"}
        
        # Test GET accounts
        try:
            response = requests.get(f"{self.base_url}/finance/accounts", headers=headers)
            if response.status_code == 200:
                self.log_result("finance", True, "GET finance/accounts successful")
            else:
                self.log_result("finance", False, "GET finance/accounts failed", response)
        except Exception as e:
            self.log_result("finance", False, f"GET finance/accounts exception: {str(e)}")
        
        # Test POST accounts
        account_data = {
            "name": "Test Bank Account",
            "balance": 1000.0
        }
        
        try:
            response = requests.post(f"{self.base_url}/finance/accounts", json=account_data, headers=headers)
            if response.status_code == 200:
                self.log_result("finance", True, "POST finance/accounts successful")
            else:
                self.log_result("finance", False, "POST finance/accounts failed", response)
        except Exception as e:
            self.log_result("finance", False, f"POST finance/accounts exception: {str(e)}")

    def test_health_api(self):
        """Test Health API"""
        print("\n=== TESTING HEALTH API ===")
        
        if not self.token:
            self.log_result("health", False, "No token available for health test")
            return
            
        headers = {"Authorization": f"Bearer {self.token}"}
        
        # Test GET health/members
        try:
            response = requests.get(f"{self.base_url}/health/members", headers=headers)
            if response.status_code == 200:
                self.log_result("health", True, "GET health/members successful")
            else:
                self.log_result("health", False, "GET health/members failed", response)
        except Exception as e:
            self.log_result("health", False, f"GET health/members exception: {str(e)}")
        
        # Test POST health/members
        member_data = {
            "name": "Test Family Member",
            "relationship": "spouse",
            "birth_date": "1990-01-15T00:00:00"
        }
        
        try:
            response = requests.post(f"{self.base_url}/health/members", json=member_data, headers=headers)
            if response.status_code == 200:
                self.log_result("health", True, "POST health/members successful")
            else:
                self.log_result("health", False, "POST health/members failed", response)
        except Exception as e:
            self.log_result("health", False, f"POST health/members exception: {str(e)}")

    def test_hobbies_api(self):
        """Test Hobbies API"""
        print("\n=== TESTING HOBBIES API ===")
        
        if not self.token:
            self.log_result("hobbies", False, "No token available for hobbies test")
            return
            
        headers = {"Authorization": f"Bearer {self.token}"}
        
        # Test GET hobbies
        try:
            response = requests.get(f"{self.base_url}/hobbies", headers=headers)
            if response.status_code == 200:
                self.log_result("hobbies", True, "GET hobbies successful")
            else:
                self.log_result("hobbies", False, "GET hobbies failed", response)
        except Exception as e:
            self.log_result("hobbies", False, f"GET hobbies exception: {str(e)}")
        
        # Test POST hobbies
        hobby_data = {
            "name": "Test Movie",
            "type": "movie",
            "status": "want_to"
        }
        
        try:
            response = requests.post(f"{self.base_url}/hobbies", json=hobby_data, headers=headers)
            if response.status_code == 200:
                self.log_result("hobbies", True, "POST hobbies successful")
            else:
                self.log_result("hobbies", False, "POST hobbies failed", response)
        except Exception as e:
            self.log_result("hobbies", False, f"POST hobbies exception: {str(e)}")

    def test_trips_api(self):
        """Test Trips API"""
        print("\n=== TESTING TRIPS API ===")
        
        if not self.token:
            self.log_result("trips", False, "No token available for trips test")
            return
            
        headers = {"Authorization": f"Bearer {self.token}"}
        
        # Test GET trips
        try:
            response = requests.get(f"{self.base_url}/trips", headers=headers)
            if response.status_code == 200:
                self.log_result("trips", True, "GET trips successful")
            else:
                self.log_result("trips", False, "GET trips failed", response)
        except Exception as e:
            self.log_result("trips", False, f"GET trips exception: {str(e)}")
        
        # Test POST trips
        trip_data = {
            "destination": "Test City",
            "country": "Test Country",
            "start_date": "2025-06-01T00:00:00",
            "end_date": "2025-06-07T00:00:00"
        }
        
        try:
            response = requests.post(f"{self.base_url}/trips", json=trip_data, headers=headers)
            if response.status_code == 200:
                self.log_result("trips", True, "POST trips successful")
            else:
                self.log_result("trips", False, "POST trips failed", response)
        except Exception as e:
            self.log_result("trips", False, f"POST trips exception: {str(e)}")

    def test_notebooks_api(self):
        """Test Notebooks API"""
        print("\n=== TESTING NOTEBOOKS API ===")
        
        if not self.token:
            self.log_result("notebooks", False, "No token available for notebooks test")
            return
            
        headers = {"Authorization": f"Bearer {self.token}"}
        
        # Test GET notebooks
        try:
            response = requests.get(f"{self.base_url}/notebooks", headers=headers)
            if response.status_code == 200:
                self.log_result("notebooks", True, "GET notebooks successful")
            else:
                self.log_result("notebooks", False, "GET notebooks failed", response)
        except Exception as e:
            self.log_result("notebooks", False, f"GET notebooks exception: {str(e)}")
        
        # Test POST notebooks
        notebook_data = {
            "name": "Test Notebook",
            "color": "#FF5733"
        }
        
        try:
            response = requests.post(f"{self.base_url}/notebooks", json=notebook_data, headers=headers)
            if response.status_code == 200:
                self.log_result("notebooks", True, "POST notebooks successful")
            else:
                self.log_result("notebooks", False, "POST notebooks failed", response)
        except Exception as e:
            self.log_result("notebooks", False, f"POST notebooks exception: {str(e)}")

    def run_all_tests(self):
        """Run all backend tests"""
        print(f"🚀 Starting Backend API Tests")
        print(f"📍 Base URL: {self.base_url}")
        
        # Test authentication first
        auth_success = self.test_auth_login()
        if not auth_success:
            # Try registration if login fails
            auth_success = self.test_auth_register()
        
        if auth_success:
            self.test_auth_me()
        
        # Test all module APIs
        self.test_events_api()
        self.test_stock_api()
        self.test_workouts_api()
        self.test_pets_api()
        self.test_finance_api()
        self.test_health_api()
        self.test_hobbies_api()
        self.test_trips_api()
        self.test_notebooks_api()
        
        # Print summary
        self.print_summary()

    def print_summary(self):
        """Print test results summary"""
        print("\n" + "="*60)
        print("🔍 BACKEND API TEST RESULTS SUMMARY")
        print("="*60)
        
        total_passed = 0
        total_failed = 0
        critical_failures = []
        
        for module, results in self.test_results.items():
            passed = results["passed"]
            failed = results["failed"]
            total_passed += passed
            total_failed += failed
            
            status = "✅ PASS" if failed == 0 else "❌ FAIL"
            print(f"{module.upper():12} | {status} | Passed: {passed:2d} | Failed: {failed:2d}")
            
            if failed > 0:
                critical_failures.append(module)
                for error in results["errors"]:
                    print(f"    └─ {error}")
        
        print("-" * 60)
        print(f"TOTAL RESULTS | Passed: {total_passed:2d} | Failed: {total_failed:2d}")
        
        if critical_failures:
            print(f"\n🚨 CRITICAL ISSUES FOUND IN: {', '.join(critical_failures).upper()}")
        else:
            print(f"\n🎉 ALL TESTS PASSED!")

if __name__ == "__main__":
    tester = BackendTester()
    tester.run_all_tests()
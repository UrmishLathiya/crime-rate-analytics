"""
Backend API Test Script
Run this to verify all endpoints work before testing the React frontend.
"""
import requests
import json

API_BASE = "http://localhost:5000"

def test_endpoint(name, method, url, data=None, headers=None):
    """Test a single endpoint"""
    try:
        if method == "GET":
            response = requests.get(url, headers=headers, timeout=10)
        else:
            response = requests.post(url, json=data, headers=headers, timeout=10)
        
        status = "✅" if response.ok else "❌"
        print(f"{status} {name}: {response.status_code}")
        return response.json() if response.ok else None
    except requests.exceptions.ConnectionError:
        print(f"❌ {name}: Connection failed - Is backend running?")
        return None
    except Exception as e:
        print(f"❌ {name}: {str(e)}")
        return None

def main():
    print("=" * 50)
    print("Crime Analytics Backend API Test")
    print("=" * 50)
    print()
    
    # 1. Health Check
    print("1. Health Check")
    health = test_endpoint("Health", "GET", f"{API_BASE}/health")
    if not health:
        print("\n⚠️  Backend not running! Start with: python secure_app.py")
        return
    print()
    
    # 2. Login
    print("2. Authentication")
    login_data = {"username": "admin", "password": "admin123"}
    auth = test_endpoint("Login", "POST", f"{API_BASE}/auth/login", data=login_data)
    
    if not auth or "access_token" not in auth:
        print("⚠️  Login failed!")
        return
    
    token = auth["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print(f"   Token received: {token[:20]}...")
    print()
    
    # 3. Dataset Info
    print("3. Dataset Info")
    test_endpoint("Dataset Info", "GET", f"{API_BASE}/dataset-info", headers=headers)
    print()
    
    # 4. Forecast
    print("4. Crime Forecast")
    forecast_data = {"district": "Central Delhi", "months_ahead": 3}
    forecast = test_endpoint("Forecast", "POST", f"{API_BASE}/forecast-district", data=forecast_data, headers=headers)
    if forecast:
        print(f"   Best model: {forecast.get('best_model', 'N/A')}")
        print(f"   Mode: {forecast.get('mode', 'N/A')}")
    print()
    
    # 5. Risk Prediction
    print("5. Risk Prediction")
    risk_data = {
        "features": {
            "total_crimes": 100,
            "crime_rate": 10.0,
            "violent_crimes": 10,
            "property_crimes": 50,
            "drug_crimes": 5,
            "evening_crimes_pct": 30,
            "night_crimes_pct": 18,
            "weekend_crimes_pct": 28
        }
    }
    risk = test_endpoint("Risk Prediction", "POST", f"{API_BASE}/predict-risk", data=risk_data, headers=headers)
    if risk:
        print(f"   Risk Level: {risk.get('risk_level', 'N/A')}")
        print(f"   Confidence: {risk.get('confidence', 'N/A')}")
    print()
    
    # 6. Hotspot Map
    print("6. Hotspot Map")
    hotspot = test_endpoint("Hotspot Map", "GET", f"{API_BASE}/hotspot-map", headers=headers)
    if hotspot:
        print(f"   Map URL: {hotspot.get('map_url', 'N/A')}")
    print()
    
    print("=" * 50)
    print("All tests complete!")
    print("=" * 50)

if __name__ == "__main__":
    main()

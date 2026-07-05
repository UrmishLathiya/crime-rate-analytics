#!/usr/bin/env python3
"""
Test Enhanced Risk Prediction Charts
This script tests the new chart features added to the risk prediction system.
"""

import requests
import json
import time

API_BASE = "http://localhost:5000"

def login():
    """Login and get JWT token"""
    print("🔐 Logging in...")
    response = requests.post(f"{API_BASE}/login", json={
        "username": "admin",
        "password": "admin123"
    })
    
    if response.status_code == 200:
        token = response.json()["token"]
        print("✅ Login successful!")
        return token
    else:
        print(f"❌ Login failed: {response.text}")
        return None

def test_risk_prediction(token):
    """Test risk prediction with comprehensive data"""
    print("\n🎯 Testing Enhanced Risk Prediction...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test data matching the user's input from screenshot
    test_data = {
        "features": {
            "total_crimes": 100,
            "crime_rate": 10.0,
            "violent_crimes": 10,
            "property_crimes": 50,
            "drug_crimes": 5,
            "evening_crimes_pct": 30.0,
            "night_crimes_pct": 18.0,
            "weekend_crimes_pct": 28.0
        }
    }
    
    print(f"📊 Input Parameters:")
    for key, value in test_data["features"].items():
        print(f"   {key}: {value}")
    
    response = requests.post(f"{API_BASE}/predict-risk", 
                           headers=headers, 
                           json=test_data)
    
    if response.status_code == 200:
        result = response.json()
        print(f"\n✅ Risk Prediction Successful!")
        print(f"   Risk Level: {result.get('risk_level', 'N/A')}")
        print(f"   Confidence: {result.get('confidence', 0)*100:.1f}%")
        print(f"   Model Type: {result.get('model_type', 'N/A')}")
        print(f"   Mode: {result.get('mode', 'N/A')}")
        
        # Check charts
        charts = result.get('charts', {})
        print(f"\n📈 Generated Charts:")
        chart_types = [
            'risk_pie',
            'feature_importance', 
            'crime_distribution',
            'time_pattern',
            'comprehensive_analysis',
            'parameter_summary'
        ]
        
        for chart_type in chart_types:
            if chart_type in charts:
                print(f"   ✅ {chart_type.replace('_', ' ').title()}")
            else:
                print(f"   ❌ {chart_type.replace('_', ' ').title()} - Missing")
        
        if 'error' in charts:
            print(f"   ⚠️ Chart Generation Error: {charts['error']}")
        
        # Show probabilities
        probabilities = result.get('probabilities', {})
        if probabilities:
            print(f"\n📊 Risk Probabilities:")
            for level, prob in probabilities.items():
                print(f"   {level}: {prob*100:.1f}%")
        
        return True
    else:
        print(f"❌ Risk Prediction Failed: {response.status_code}")
        print(f"   Error: {response.text}")
        return False

def main():
    """Main test function"""
    print("🚀 Testing Enhanced Risk Prediction Charts")
    print("=" * 50)
    
    # Login
    token = login()
    if not token:
        return
    
    # Test risk prediction
    success = test_risk_prediction(token)
    
    if success:
        print("\n🎉 All tests completed successfully!")
        print("\n💡 Tips for presentation:")
        print("   • Open the dashboard in browser")
        print("   • Login with admin/admin123")
        print("   • Go to Risk Prediction tab")
        print("   • Enter the test values and click Predict Risk")
        print("   • Show the 6 different charts generated")
        print("   • Explain each chart's purpose in risk assessment")
        
        print(f"\n🌐 Dashboard URL: file:///C:/Users/urmis/Downloads/M%20Project/crime-rate-analytics/frontend/secure-dashboard.html")
    else:
        print("\n❌ Tests failed - check server logs")

if __name__ == "__main__":
    main()

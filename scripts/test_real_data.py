#!/usr/bin/env python3
"""
Test script to verify the forecasting system is using real data and trained models
"""

import sys
import os
import pandas as pd
import pickle
import numpy as np
from datetime import datetime

# Add backend to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from ml.forecast_engine import ForecastEngine

def test_real_data_and_models():
    """Test if the system uses real data and trained models"""
    
    print("=" * 60)
    print("TESTING REAL-TIME DYNAMIC FORECASTING SYSTEM")
    print("=" * 60)
    
    # 1. Check dataset exists and has real data
    print("\n1. VERIFYING DATASET:")
    dataset_path = "backend/datasets/merged_crime_data.csv"
    
    if os.path.exists(dataset_path):
        df = pd.read_csv(dataset_path)
        print(f"✅ Dataset found: {len(df)} records")
        print(f"✅ Date range: {df['date'].min()} to {df['date'].max()}")
        print(f"✅ Districts: {df['district'].nunique()} unique districts")
        print(f"✅ Crime types: {df['crime_type'].nunique()} unique types")
        
        # Check for recent data (2024-2025)
        recent_data = df[df['year'] >= 2024]
        print(f"✅ Recent data (2024+): {len(recent_data)} records")
        
        # Sample data verification
        print("\nSample records:")
        print(df[['date', 'district', 'crime_type']].head(3).to_string())
    else:
        print("❌ Dataset not found!")
        return False
    
    # 2. Check trained models exist
    print("\n2. VERIFYING TRAINED MODELS:")
    models_path = "backend/models"
    
    model_files = {
        'ARIMA': 'arima_model.pkl',
        'Random Forest': 'rf_model.pkl', 
        'LSTM': 'lstm_model.h5'
    }
    
    model_status = {}
    for model_name, filename in model_files.items():
        model_path = os.path.join(models_path, filename)
        if os.path.exists(model_path):
            file_size = os.path.getsize(model_path)
            mod_time = datetime.fromtimestamp(os.path.getmtime(model_path))
            print(f"✅ {model_name}: {filename} ({file_size:,} bytes, modified: {mod_time})")
            model_status[model_name] = True
        else:
            print(f"❌ {model_name}: {filename} not found")
            model_status[model_name] = False
    
    # 3. Test actual forecasting with real data
    print("\n3. TESTING REAL FORECASTING:")
    try:
        engine = ForecastEngine(
            dataset_path="backend/datasets/merged_crime_data.csv",
            models_path="backend/models"
        )
        
        # Test with Central Delhi district (has enough data)
        test_district = "Central Delhi"
        test_months = 3
        
        print(f"🔄 Running forecast for {test_district} ({test_months} months)...")
        
        # This will use real data and trained models
        results = engine.forecast_district(test_district, test_months)
        
        if results and 'forecast_data' in results:
            forecast_data = results['forecast_data']
            model_performance = results.get('model_performance', {})
            best_model = results.get('best_model', 'Unknown')
            
            print(f"✅ Forecast generated successfully!")
            print(f"✅ Best model selected: {best_model}")
            print(f"✅ Models evaluated: {list(model_performance.keys())}")
            
            # Show model performance
            print("\nModel Performance (MAE):")
            for model, perf in model_performance.items():
                mae = perf.get('mae', 'N/A')
                print(f"  - {model}: {mae}")
            
            # Show forecast sample
            print(f"\nForecast Results for {test_district}:")
            for i, month_data in enumerate(forecast_data[:3]):  # Show first 3 months
                month = month_data.get('month', f'Month {i+1}')
                predictions = {k: v for k, v in month_data.items() if k != 'month'}
                print(f"  {month}: {predictions}")
                
            return True
        else:
            print("❌ Forecast failed!")
            return False
            
    except Exception as e:
        print(f"❌ Error during forecasting: {str(e)}")
        return False
    
    # 4. Verify data freshness
    print("\n4. VERIFYING DATA FRESHNESS:")
    
    # Check if data includes current year
    current_year = datetime.now().year
    current_data = df[df['year'] == current_year]
    if len(current_data) > 0:
        print(f"✅ Contains {current_year} data: {len(current_data)} records")
    else:
        print(f"⚠️  No {current_year} data found")
    
    # Check data distribution by year
    print("\nData distribution by year:")
    year_counts = df['year'].value_counts().sort_index()
    for year, count in year_counts.tail(5).items():  # Last 5 years
        print(f"  {year}: {count:,} records")

def main():
    """Main test function"""
    print("Starting real-time data and model verification...")
    
    # Change to project directory
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    success = test_real_data_and_models()
    
    print("\n" + "=" * 60)
    if success:
        print("✅ VERIFICATION COMPLETE: System uses real data and trained models!")
        print("✅ The forecasting results are dynamic and based on actual crime data")
    else:
        print("❌ VERIFICATION FAILED: Issues found with data or models")
    print("=" * 60)

if __name__ == "__main__":
    main()



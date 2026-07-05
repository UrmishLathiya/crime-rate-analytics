#!/usr/bin/env python3
"""
DEMO SCRIPT FOR PRESENTATION
Quick demonstration of the Crime Analytics System
"""

import sys
import os
sys.path.append('backend')

from ml.forecast_engine import ForecastEngine
import pandas as pd

def demo_presentation():
    """Live demo script for presentation"""
    
    print("🎯 CRIME RATE ANALYTICS - LIVE DEMO")
    print("=" * 50)
    
    # Step 1: Show system initialization
    print("\n1. INITIALIZING ML SYSTEM...")
    try:
        engine = ForecastEngine(
            dataset_path="backend/datasets/merged_crime_data.csv",
            models_path="backend/models"
        )
        print("✅ System initialized successfully!")
        print(f"✅ Loaded {len(engine.data):,} crime records")
    except Exception as e:
        print(f"❌ Error: {e}")
        return
    
    # Step 2: Show available districts
    print("\n2. AVAILABLE DISTRICTS:")
    districts = engine.data['district'].unique()
    for i, district in enumerate(districts, 1):
        count = len(engine.data[engine.data['district'] == district])
        print(f"   {i}. {district}: {count:,} records")
    
    # Step 3: Demo forecasting for a district
    demo_district = "Central Delhi"  # Best district with most data
    print(f"\n3. GENERATING FORECAST FOR {demo_district.upper()}...")
    
    try:
        # Generate forecast
        results = engine.forecast_district(demo_district, months_ahead=6)
        
        print("✅ Forecast completed!")
        print(f"✅ Best model selected: {results['best_model'].upper()}")
        
        # Show model performance
        print("\n📊 MODEL PERFORMANCE (MAE - Lower is Better):")
        for model, performance in results['model_performance'].items():
            mae = performance['mae']
            if mae == float('inf'):
                print(f"   {model.upper()}: FAILED")
            else:
                star = " ⭐" if model == results['best_model'] else ""
                print(f"   {model.upper()}: {mae:.2f}{star}")
        
        # Show forecast results
        print(f"\n🔮 CRIME FORECAST FOR {demo_district.upper()}:")
        print("Month     | ARIMA | SARIMA| LSTM  | R.Forest | Best")
        print("-" * 55)
        
        for forecast in results['forecast_data']:
            month = forecast['month']
            arima = forecast.get('arima', 0)
            sarima = forecast.get('sarima', 0)
            lstm = forecast.get('lstm', 0)
            rf = forecast.get('random_forest', 0)
            
            # Determine best prediction
            best_model = results['best_model']
            best_pred = forecast.get(best_model, 0)
            
            print(f"{month}  | {arima:5d} | {sarima:5d} | {lstm:5d} | {rf:8d} | {best_pred:4d}")
        
    except Exception as e:
        print(f"❌ Forecast failed: {e}")
        return
    
    # Step 4: Show data insights
    print(f"\n4. DATA INSIGHTS FOR {demo_district}:")
    district_data = engine.data[engine.data['district'] == demo_district]
    
    # Crime types
    crime_types = district_data['crime_type'].value_counts().head(5)
    print("   Top Crime Types:")
    for crime, count in crime_types.items():
        print(f"     • {crime}: {count:,} cases")
    
    # Monthly trend
    monthly_data = engine.prepare_district_data(demo_district)
    avg_monthly = monthly_data['crime_count'].mean()
    latest_month = monthly_data['crime_count'].iloc[-1]
    print(f"   📈 Average monthly crimes: {avg_monthly:.0f}")
    print(f"   📊 Latest month crimes: {latest_month}")
    
    # Step 5: System capabilities summary
    print("\n5. SYSTEM CAPABILITIES:")
    print("   ✅ Real-time crime forecasting")
    print("   ✅ 4 ML models (ARIMA, SARIMA, LSTM, Random Forest)")
    print("   ✅ Automatic best model selection")
    print("   ✅ District-specific predictions")
    print("   ✅ Performance evaluation and visualization")
    print("   ✅ Secure web interface with authentication")
    
    print("\n" + "=" * 50)
    print("🎯 DEMO COMPLETED SUCCESSFULLY!")
    print("Ready for questions and viva! 🚀")

def quick_stats():
    """Show quick system statistics"""
    print("\n📊 QUICK SYSTEM STATISTICS:")
    
    try:
        # Load data quickly
        df = pd.read_csv("backend/datasets/merged_crime_data.csv")
        
        print(f"   📁 Total Records: {len(df):,}")
        print(f"   📅 Date Range: {df['date'].min()} to {df['date'].max()}")
        print(f"   🏙️  Districts: {df['district'].nunique()}")
        print(f"   🚨 Crime Types: {df['crime_type'].nunique()}")
        
        # Recent data
        df['date'] = pd.to_datetime(df['date'])
        recent = df[df['date'] >= '2024-01-01']
        print(f"   🔥 2024+ Records: {len(recent):,}")
        
    except Exception as e:
        print(f"   ❌ Error loading stats: {e}")

if __name__ == "__main__":
    # Quick stats first
    quick_stats()
    
    # Full demo
    demo_presentation()
    
    print("\n💡 PRESENTATION TIPS:")
    print("1. Start by showing the web interface at http://localhost:5000")
    print("2. Login with admin/admin123")
    print("3. Generate a live forecast for Central Delhi")
    print("4. Explain why SARIMA often wins (seasonal patterns)")
    print("5. Show the performance comparison chart")
    print("6. Discuss real-world applications")

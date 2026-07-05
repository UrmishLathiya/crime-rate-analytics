# Crime Rate Analytics - AI Agent Instructions

## Project Overview
Crime forecasting and risk assessment platform using ML models (ARIMA, SARIMA, LSTM, Random Forest) with Flask backend, HTML/JS frontend, and JWT authentication. Dataset: 85,000+ crime records (2021-2025).

## Architecture & Data Flow

### Core Application Entry Points
- **Production**: `backend/secure_app.py` (main Flask app with JWT auth, 1630 lines)
- **Docker**: `backend/app.py` → imports `secure_app` for containerized deployment
- **Data Source**: `backend/datasets/merged_crime_data.csv` (canonical dataset with timestamped backups)

### Key Components
1. **ML Engine** (`backend/ml/`):
   - `forecast_engine.py`: ForecastEngine class handles all time-series forecasting (ARIMA/SARIMA/LSTM)
   - `risk_classifier.py`: Random Forest-based risk prediction with chart generation
   - `data_processor.py`: CSV validation, preprocessing, and monthly aggregation
   - `hotspot_visualizer.py`: Folium-based geographic heatmaps

2. **Authentication** (`backend/auth/`):
   - JWT-based with three roles: `admin`, `analyst`, `officer`
   - Default credentials: `admin/admin123`, `analyst/analyst123`
   - Decorators: `@token_required`, `@admin_required`, `@role_required(['admin', 'analyst'])`
   - User data stored in `auth/users.json` with bcrypt password hashing

3. **Frontend**:
   - `frontend/secure-dashboard.html`: Single-page app with login, forecasting, risk prediction, and hotspot views
   - Uses vanilla JS with fetch API, Chart.js for visualizations
   - JWT token stored in localStorage, passed as `Authorization: Bearer <token>`

## Critical Workflows

### Running the Application
```bash
# Development (backend only)
cd crime-rate-analytics/backend
python secure_app.py  # Runs on http://localhost:5000

# Docker (full stack)
cd crime-rate-analytics
docker-compose up  # Backend:5000, Frontend:3000
```

### Testing Endpoints
```bash
# Use test_api.py for quick validation
python backend/test_api.py  # Tests /health, /auth/login, returns token

# Manual API testing
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### ML Model Workflows
- **Forecasting**: POST `/forecast-district` with `{district, months_ahead}` → trains all 4 models, returns best performer with MAE/RMSE metrics
- **Risk Prediction**: POST `/predict-risk` with 8 parameters (crime counts, rates, percentages) → generates 6 chart types as base64 images
- **Model Retraining**: POST `/admin/retrain-models` (admin-only) → uses `scripts/retrain_models.py` to update pickled models in `backend/models/`

## Project-Specific Conventions

### Data Handling
- **Dataset updates**: Upload CSVs via `/admin/upload-dataset` → creates timestamped backup (`backup_YYYYMMDD_HHMMSS_merged_crime_data.csv`) → validates structure → overwrites `merged_crime_data.csv`
- **Column standardization**: `data_processor.py` normalizes column names (e.g., `Date`/`DATE` → `date`, `District`/`DISTRICT` → `district`)
- **Monthly aggregation**: ML models expect monthly crime counts grouped by `year_month` period

### Error Handling Patterns
- **Numpy serialization**: All API responses use `convert_numpy_types()` to convert numpy arrays/scalars to native Python types for JSON compatibility
- **Optional dependency imports**: Wrap `import matplotlib`, `import tensorflow` in try-except blocks with fallback flags (`PLOTTING_AVAILABLE`, `ML_AVAILABLE`)
- **Chart generation**: If matplotlib unavailable, return `{"chart": null}` instead of failing

### API Response Structure
```python
# Forecast response
{
  "district": "Central Delhi",
  "best_model": "SARIMA",
  "forecast_values": [120, 125, ...],
  "confidence_interval": {"lower": [...], "upper": [...]},
  "metrics": {"mae": 12.5, "rmse": 15.8},
  "plot_base64": "data:image/png;base64,..."
}

# Risk prediction response
{
  "predicted_class": "High Risk",
  "prediction_confidence": 0.85,
  "feature_importance": {...},
  "charts": {
    "risk_distribution": "base64...",
    "feature_importance": "base64...",
    // 4 more chart types
  }
}
```

## File Organization Rules
- **Datasets**: `backend/datasets/` (merged CSVs, backups, processed outputs)
- **Models**: `backend/models/` (pickled scikit-learn/TensorFlow models)
- **Static outputs**: `backend/static/forecast_plots/`, `backend/static/hotspot_maps/` (generated visualizations)
- **Scripts**: `scripts/data_preprocessing.py`, `scripts/retrain_models.py` (standalone utilities)

## Common Pitfalls
1. **Date column inconsistency**: Always check for both `date` and `Date` columns; use `data_processor.py` for normalization
2. **JWT token expiry**: Default expiration is 1 hour; use `/auth/refresh` endpoint for token renewal
3. **Docker volume mounts**: Dataset changes inside container won't persist unless volumes are properly mapped in `docker-compose.yml`
4. **Model retraining**: Requires sufficient data (30+ days recommended); automatically selects best model based on cross-validation metrics

## Integration Points
- **External dependencies**: None (fully self-contained)
- **Database**: JSON files for user management (`auth/users.json`); CSV for all crime data
- **Frontend ↔ Backend**: REST API with JWT; no WebSocket or real-time updates
- **Chart rendering**: Backend generates base64-encoded PNG images using matplotlib; frontend displays via data URLs

## Key Files for Reference
- [secure_app.py](crime-rate-analytics/backend/secure_app.py): API endpoints and application logic (lines 491-1585 for all routes)
- [forecast_engine.py](crime-rate-analytics/backend/ml/forecast_engine.py): Core ML forecasting logic
- [data_processor.py](crime-rate-analytics/backend/ml/data_processor.py): CSV validation and preprocessing patterns
- [README.md](crime-rate-analytics/README.md): User-facing documentation with setup instructions
- [PROJECT_EXPLANATION.md](crime-rate-analytics/PROJECT_EXPLANATION.md): Detailed ML parameter documentation

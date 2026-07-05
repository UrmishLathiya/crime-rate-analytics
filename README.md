# 🛡️ Crime Rate Analytics: Enhancing Safety Through Crime Rate Forecasting

A comprehensive, deployable data science platform for crime analysis, forecasting, and risk classification using machine learning models (ARIMA, SARIMA, LSTM, Random Forest) and interactive geographical visualizations.

---

## 🎯 Project Overview

This platform processes over **85,000+ real-world crime records** spanning from 2021 to 2025 across multiple major districts. It provides safety organizations and law enforcement with three core intelligence vectors:

1. **Crime Forecasting**: ARIMA, SARIMA, and LSTM neural network models predicting future crime volumes with automatic best-model selection.
2. **Risk Assessment**: A Random Forest classifier determining risk levels (High, Medium, Low) for custom crime incident profiles.
3. **Hotspot Maps**: Dynamic Leaflet maps marking density of incidents and geographical risk markers.

---

## 🏗️ Repository Layout

The project is structured logically into separate backend, frontend, scripts, and documentation folders:

```
M Project/ (Repository Root)
├── backend/                     # Flask REST API Backend
│   ├── app.py                  # Docker entrypoint
│   ├── secure_app.py           # Core routes & server configuration
│   ├── auth/                   # JWT & User Access Management
│   ├── ml/                     # ML modules (Forecasting, Risk Classifier)
│   ├── datasets/               # Preprocessed CSV crime databases
│   ├── models/                 # Saved machine learning models (.pkl, .h5)
│   ├── static/                 # Static directories (generated plots & maps)
│   └── requirements.txt        # Backend dependencies
│
├── frontend-react/              # Modern React Dashboard (Vite + Tailwind CSS)
│   ├── src/                    # Source components, pages, context
│   └── package.json            # React project metadata & script commands
│
├── frontend-static/             # Classic HTML/CSS/JS Dashboards
│   ├── secure-dashboard.html   # Fully connected secure dashboard
│   └── simple-dashboard.html   # Simple connected dashboard
│
├── scripts/                    # Preprocessing, retraining, & verification scripts
│   ├── data_preprocessing.py   # Dataset pre-processor
│   ├── retrain_models.py       # ML retraining pipeline
│   ├── demo_script.py          # Command line presentation demo
│   └── monitor_system.py       # Real-time data freshness checker
│
├── docs/                       # Project Documentation & Viva Guides
│   ├── PROJECT_EXPLANATION.md  # Architectural deep-dive
│   ├── PRESENTATION_GUIDE.md   # Presentation script & tips
│   └── ML_PARAMETERS_GUIDE.md  # ML tuning settings
│
├── legacy-mockups/             # Archive of original mockup pages
│   ├── app/                    # Offline HTML pages
│   └── auth/                   # Offline auth pages
│
├── START_BACKEND.bat           # Quickstart script for Flask backend
├── START_FRONTEND.bat          # Quickstart script for React frontend
└── docker-compose.yml          # Container configuration for deployment
```

---

## 🚀 Quick Start Guide

### 1. Flask API Backend
* Make sure you have python installed.
* To quickly start the backend using the local virtual environment, simply run:
  ```bash
  START_BACKEND.bat
  ```
  The API will start quickly using lazy loading and listen at `http://localhost:5000`.

### 2. React Dashboard Frontend
* Make sure you have Node.js installed.
* To start the modern React development server on Vite, run:
  ```bash
  START_FRONTEND.bat
  ```
  The app will build and open automatically at [http://localhost:3000](http://localhost:3000).

### 3. Static HTML Dashboard
* Start a simple web server in the root workspace, for example, using Python:
  ```bash
  python -m http.server 8000
  ```
* Open your browser and navigate to: [http://localhost:8000/legacy-mockups/auth/login.html](http://localhost:8000/legacy-mockups/auth/login.html).
* Log in, and it will redirect to [http://localhost:8000/frontend-static/secure-dashboard.html](http://localhost:8000/frontend-static/secure-dashboard.html), connected to the Flask backend on port `5000`.

---

## 🔐 Security & Access Role Credentials

The authentication uses role-based access control with secure JWT tokens. You can log in using these demo credentials:

| Role | Username | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **System Administrator** | `admin` (or `admin@crimeanalytics.com`) | `admin123` | Full access, user management, dataset upload, model retraining |
| **Crime Analyst** | `analyst` (or `analyst@crimeanalytics.com`) | `analyst123` | Forecasting, risk assessment, hotspot maps |
| **Police Officer** | `officer` (or `officer@crimeanalytics.com`) | `officer123` | Read-only dashboard view |

---

## 🐳 Docker Deployment

The application is fully containerized. You can spin up both backend and static frontend services using:
```bash
docker-compose up --build
```
This serves the API on port `5000` and the frontend dashboard on port `3000` inside Docker networks.

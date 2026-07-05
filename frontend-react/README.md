# Crime Analytics Dashboard - React Frontend

A modern, production-ready React dashboard for crime analytics, designed for police officers.

## 🚀 Quick Start

### 1. Start Backend (Required First!)

```bash
cd crime-rate-analytics/backend
python secure_app.py
```

Wait for: `Running on http://127.0.0.1:5000`

### 2. Start Frontend

```bash
cd crime-rate-analytics/frontend-react
npm install
npm run dev
```

Open http://localhost:5173

## 📡 API Integration

The dashboard connects to these backend endpoints:

| Feature | Endpoint | Status |
|---------|----------|--------|
| Login | `POST /auth/login` | ✅ |
| Health Check | `GET /health` | ✅ |
| Risk Prediction | `POST /predict-risk` | ✅ |
| Crime Forecast | `POST /forecast-district` | ✅ |
| Hotspot Map | `GET /hotspot-map` | ✅ |
| Dataset Info | `GET /dataset-info` | ✅ |

## 📁 Project Structure

```
frontend-react/
├── src/
│   ├── components/
│   │   ├── RiskCard.jsx         # Risk assessment with API
│   │   ├── ForecastCard.jsx     # Mini forecast preview
│   │   ├── ForecastPage.jsx     # Full forecast analysis
│   │   ├── HotspotCard.jsx      # Map preview with API
│   │   ├── ActionPanel.jsx      # Patrol recommendations
│   │   ├── IncidentTable.jsx    # Recent incidents
│   │   ├── SituationSummary.jsx # Alert banner
│   │   └── Header.jsx           # Navigation
│   ├── pages/
│   │   ├── Login.jsx            # Login with status check
│   │   └── Dashboard.jsx        # Main dashboard
│   ├── context/
│   │   └── AuthContext.jsx      # JWT authentication
│   ├── hooks/
│   │   └── useApi.js            # All API hooks
│   └── utils/
│       └── translations.js      # ML to human-friendly text
```

## 🎨 Features

- **Real-time API connection** - Live data from Flask backend
- **Backend status indicator** - Shows connection state
- **Framer Motion animations** - Smooth transitions
- **Tailwind CSS** - Modern, responsive styling
- **Officer-friendly language** - No technical ML jargon

## 🔐 Demo Accounts

- **Commander**: admin / admin123
- **Analyst**: analyst / analyst123  
- **Officer**: officer / officer123

## 🛠️ Troubleshooting

### Login shows "Server offline"
1. Start backend: `python secure_app.py`
2. Verify: http://localhost:5000/health

### "Failed to fetch" errors
- Check browser console (F12)
- Backend must be on port 5000
- CORS is enabled by default

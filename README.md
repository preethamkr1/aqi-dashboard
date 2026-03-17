# 🌫️ UPICS — Urban Pollution Intelligence & Control System

**Government-grade smart city environmental monitoring platform** for real-time AQI tracking, AI-driven predictions, authority alerts, and citizen safety guidance across Indian cities.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📡 Real-time AQI | Live readings from 8+ zones every 30 seconds |
| 🗺️ Interactive Map | Leaflet.js pollution heatmap with zone popups |
| 🤖 AI Forecast | 24-hour LSTM-XGBoost ensemble predictions |
| 🚨 Authority Alerts | Auto + manual alerts to CPCB, Traffic Police, Municipal |
| 🏭 Source Attribution | Traffic / Industry / Construction breakdown |
| ❤️ Health Guidance | Dynamic AQI-based citizen safety advice |
| 🔐 Auth System | JWT login — Citizen & Admin roles |
| 🇮🇳 India Search | Search & monitor any Indian city location |

---

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/upics.git
cd upics
```

### 2. Install backend dependencies
```bash
cd backend
npm install
```

### 3. Configure environment
```bash
# backend/.env is pre-configured for local MongoDB
# Edit if needed:
MONGO_URI=mongodb://127.0.0.1:27017/upics
PORT=5000
JWT_SECRET=upics_secret_key_2026_secure
```

### 4. Start MongoDB
```bash
# Windows
mongod --dbpath C:\data\db

# macOS/Linux
mongod --dbpath ~/data/db
```

### 5. Start the server
```bash
cd backend
node server.js
```

### 6. Open in browser
```
http://localhost:5000
```

---

## 🔐 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@upics.gov` | `admin123` |
| Citizen | `citizen@demo.com` | `demo123` |

---

## 📁 Project Structure

```
upics/
├── backend/
│   ├── server.js              # Express entry point
│   ├── models/               # Mongoose models (User, PollutionRecord, Alert, Sensor)
│   ├── routes/               # API routes (auth, pollution, alerts, admin)
│   ├── middleware/           # JWT auth guard
│   ├── utils/                # AQI calculator, AI engine, IoT simulator
│   └── package.json
├── frontend/
│   ├── index.html            # Landing page
│   ├── login.html / register.html
│   ├── dashboard.html        # Citizen dashboard
│   ├── admin.html            # Admin control center
│   ├── pricing.html
│   ├── css/                  # global, auth, dashboard, admin styles
│   └── js/                   # api.js, dashboard.js, admin.js
├── .gitignore
└── README.md
```

---

## 🌐 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register user |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/pollution/latest` | — | Latest AQI per zone |
| GET | `/api/pollution/map` | — | Map data |
| GET | `/api/pollution/predict` | — | 24h AI forecast |
| GET | `/api/alerts` | — | Active alerts |
| POST | `/api/alerts` | Admin | Create manual alert |
| GET | `/api/admin/stats` | Admin | Platform stats |
| GET | `/api/admin/reports` | Admin | 24h reports |

---

## 🏙️ Supported Zones (Delhi NCR)
Connaught Place · Anand Vihar · Wazirpur · Lodhi Garden · Rohini Sector 8 · Okhla Phase II · ITO Crossing · Dwarka Sec 8

India city search supports **50+ major Indian cities**.

---

## 🛠️ Tech Stack

**Backend**: Node.js, Express, MongoDB, Mongoose, JWT, bcrypt  
**Frontend**: Vanilla HTML/CSS/JS, Chart.js, Leaflet.js  
**AI Engine**: Simulated LSTM-XGBoost ensemble (rule-based for demo)

---

## 📜 License
MIT — Free to use, modify and distribute.

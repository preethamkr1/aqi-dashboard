# 🌍 AQI Dashboard — Real-Time Air Quality Monitoring System

React • Node.js • Chart.js • Leaflet • AQI API

A modern, real-time Air Quality Index (AQI) dashboard to monitor pollution levels across metropolitan cities in India.

---

## 🇮🇳 The Problem

Air pollution is one of the biggest health threats in India.

❌ People don’t have access to real-time AQI data
❌ No awareness of health impact
❌ Hard to compare pollution across cities
❌ No simple visual tools for understanding trends

Millions are exposed daily — without knowing the risk.

---

## 💡 The Solution

AQI Dashboard is a real-time pollution monitoring platform that provides:

* 📍 Live AQI data for multiple cities
* 📊 Interactive charts and trends
* 🧠 Smart health recommendations
* 🔍 City-based search and monitoring

Designed to be simple, fast, and accessible.

---

## ✨ Features

| Feature               | Description                                 |
| --------------------- | ------------------------------------------- |
| 🌍 Real-Time AQI      | Live pollution data using external APIs     |
| 🔍 City Search        | Search and monitor specific cities or areas |
| 📊 Data Visualization | Graphs for AQI trends and predictions       |
| 🧠 Health Suggestions | Recommendations based on AQI levels         |
| 🗺️ Map Integration   | Location-based AQI visualization (Leaflet)  |
| 🤖 AI Prediction      | Future AQI estimation using logic/models    |
| ⚡ Fast UI             | Clean and responsive interface              |

---

## 🏗️ Architecture

```
Users (Browser)
       │
       ▼
Frontend (React + Vite)
       │
       ▼
Backend (Node.js + Express)
       │
       ▼
AQI API (WAQI / OpenWeather)
       │
       ▼
Charts + Map Rendering
```

---

## 🛠️ Tech Stack

### Frontend

* React.js (Vite)
* Tailwind CSS / CSS
* Chart.js / Recharts
* Leaflet (Maps)

### Backend

* Node.js
* Express.js

### APIs

* WAQI API / OpenWeather API

### DevOps

* GitHub
* Vercel (Frontend)
* Render / Railway (Backend)

---

## 🌐 Live Demo

🚀 (Deploy on Vercel)

---

---

## 📁 Project Structure

```
aqi-dashboard/
├── frontend/
│   ├── src/
│   ├── components/
│   ├── pages/
│   └── package.json
│
├── backend/
│   ├── routes/
│   ├── models/
│   ├── utils/
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

* Node.js >= 18
* npm / yarn

---

### 🔹 Frontend Setup

```
cd frontend
npm install
npm run dev
```

---

### 🔹 Backend Setup

```
cd backend
npm install
node server.js
```

---

## 🔑 Environment Variables

Create `.env` file in backend:

```
AQI_API_KEY=your_api_key_here
PORT=5000
```

⚠️ Never push `.env` to GitHub

---

## 📊 AQI Levels & Health Impact

| AQI     | Level                 | Health Impact    |
| ------- | --------------------- | ---------------- |
| 0–50    | Good                  | Safe             |
| 51–100  | Moderate              | Minor discomfort |
| 101–150 | Unhealthy (Sensitive) | Breathing issues |
| 151–200 | Unhealthy             | Health effects   |
| 201–300 | Very Unhealthy        | Serious issues   |
| 301+    | Hazardous             | Emergency        |

---

## 🧠 Future Improvements

* 📈 Historical AQI analytics
* 🌐 Multi-city comparison
* 📱 Mobile app version
* 🤖 Advanced ML predictions
* 🔔 Pollution alerts & notifications

---

## 🏆 Use Case

* Public awareness platform
* Smart city dashboards
* Environmental monitoring systems
* Hackathons & research projects

---

## 📄 License

Open-source project for learning and development.

---

## 👨‍💻 Author

**Preetham K R**

---

## 🚀 Final Note

Clean air is a necessity, not a luxury.

Let’s make pollution visible — so we can fight it better. 🌱

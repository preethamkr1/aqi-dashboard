const axios = require("axios");
const PollutionRecord = require("../models/PollutionRecord");
const Alert = require("../models/Alert");
const Sensor = require("../models/Sensor");
const { calculateAQI } = require("./aqi");
const { attributeSource, calcRiskScore } = require("./aiPrediction");

const TOKEN = process.env.WAQI_TOKEN || "1672c628b3ee681242c30c3005f9530793cfcd73";


// 🔥 Bangalore + Karnataka zones (REAL DIFFERENT AQI)
const ZONES = [

  { name: "Bangalore Central", lat: 12.9716, lng: 77.5946, zone: "traffic", sensorId: "SNS-001" },
  { name: "Whitefield", lat: 12.9698, lng: 77.7499, zone: "industrial", sensorId: "SNS-002" },
  { name: "Electronic City", lat: 12.8456, lng: 77.6603, zone: "industrial", sensorId: "SNS-003" },
  { name: "Yelahanka", lat: 13.1005, lng: 77.5963, zone: "residential", sensorId: "SNS-004" },
  { name: "BTM Layout", lat: 12.9166, lng: 77.6101, zone: "traffic", sensorId: "SNS-005" },

  { name: "Mysuru", lat: 12.2958, lng: 76.6394, zone: "residential", sensorId: "SNS-006" },
  { name: "Mangalore", lat: 12.9141, lng: 74.8560, zone: "industrial", sensorId: "SNS-007" },
  { name: "Hubli", lat: 15.3647, lng: 75.1240, zone: "commercial", sensorId: "SNS-008" },

  // ✅ YOUR AREA
  { name: "Chikkaballapur", lat: 13.4355, lng: 77.7315, zone: "residential", sensorId: "SNS-009" }
];


// 🔥 FETCH REAL AQI USING GEO (IMPORTANT CHANGE)
async function fetchRealAQI(zone) {

  try {

    const url = `https://api.waqi.info/feed/geo:${zone.lat};${zone.lng}/?token=${TOKEN}`;

    const response = await axios.get(url);

    if (response.data.status !== "ok") return null;

    const data = response.data.data;

    const pm25 = data.iaqi?.pm25?.v || 0;
    const pm10 = data.iaqi?.pm10?.v || 0;
    const no2  = data.iaqi?.no2?.v || 0;
    const co   = data.iaqi?.co?.v || 0;
    const so2  = data.iaqi?.so2?.v || 0;
    const o3   = data.iaqi?.o3?.v || 0;

    const aqi = data.aqi === "-" ? 0 : data.aqi;

    const { category } = calculateAQI(pm25, pm10, no2);

    const source = attributeSource(pm25, pm10, no2, co, "Medium", zone.zone);
    const riskScore = calcRiskScore(aqi, zone.zone);

    return {
      location: {
        name: zone.name,
        city: "Karnataka",
        lat: zone.lat,
        lng: zone.lng,
        zone: zone.zone
      },
      pm25, pm10, no2, co, so2, o3,
      aqi,
      aqiCategory: category,
      trafficDensity: "Medium",
      weather: {
        temperature: data.iaqi?.t?.v || 25,
        humidity: data.iaqi?.h?.v || 60,
        windSpeed: data.iaqi?.w?.v || 5,
        windDirection: "N",
        rainfall: 0
      },
      source,
      riskScore,
      sensorId: zone.sensorId,
      timestamp: new Date()
    };

  } catch (err) {

    console.error("WAQI fetch error:", zone.name, err.message);
    return null;

  }
}


// 🔥 ALERT SYSTEM (same)
async function checkAndCreateAutoAlerts(records) {

  for (const rec of records) {

    if (rec.aqi > 200) {

      await Alert.findOneAndUpdate(
        { "location.name": rec.location.name, status: "active" },
        {
          type: "auto",
          severity: "high",
          title: `⚠️ Pollution Alert — ${rec.location.name}`,
          message: `AQI is ${rec.aqi} (${rec.aqiCategory})`,
          "location.name": rec.location.name,
          aqiValue: rec.aqi,
          status: "active",
          sentAt: new Date()
        },
        { upsert: true }
      );

    }

  }

}


// INIT SENSORS
async function initSensors() {

  for (const z of ZONES) {

    await Sensor.findOneAndUpdate(
      { sensorId: z.sensorId },
      {
        sensorId: z.sensorId,
        name: `UPICS-${z.sensorId}`,
        type: "WAQI",
        location: z,
        status: "online"
      },
      { upsert: true }
    );

  }

}


// RUN FETCH
async function runSimulation() {

  try {

    const records = [];

    for (const zone of ZONES) {

      const data = await fetchRealAQI(zone);
      if (data) records.push(data);

    }

    if (!records.length) return;

    await PollutionRecord.insertMany(records);
    await checkAndCreateAutoAlerts(records);

    console.log("🌍 AQI:", records.map(r => `${r.location.name}:${r.aqi}`).join(", "));

  } catch (err) {

    console.error("Simulation error:", err.message);

  }

}


// START
function startSimulator(intervalMs = 300000) {

  console.log("🚀 Real AQI started...");
  runSimulation();

  return setInterval(runSimulation, intervalMs);

}

module.exports = { startSimulator, initSensors, ZONES };
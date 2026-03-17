const mongoose = require('mongoose');

const pollutionRecordSchema = new mongoose.Schema({
  location: {
    name: { type: String, required: true },
    city: { type: String, default: 'Delhi' },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    zone: { type: String, enum: ['residential', 'industrial', 'commercial', 'traffic', 'green'] }
  },
  pm25: { type: Number, required: true },   // µg/m³
  pm10: { type: Number, required: true },
  no2:  { type: Number, required: true },   // ppb
  co:   { type: Number, required: true },   // ppm
  so2:  { type: Number, required: true },   // ppb
  o3:   { type: Number, required: true },   // ppb
  aqi:  { type: Number, required: true },
  aqiCategory: {
    type: String,
    enum: ['Good', 'Moderate', 'Unhealthy for Sensitive Groups', 'Unhealthy', 'Very Unhealthy', 'Hazardous'],
    required: true
  },
  trafficDensity: { type: String, enum: ['Low', 'Medium', 'High', 'Very High'], default: 'Medium' },
  weather: {
    temperature: Number,   // °C
    humidity: Number,      // %
    windSpeed: Number,     // km/h
    windDirection: String,
    rainfall: Number       // mm
  },
  source: {
    traffic: Number,       // percentage
    construction: Number,
    industry: Number,
    burning: Number,
    other: Number
  },
  riskScore: { type: Number, min: 0, max: 10 },
  sensorId: { type: String },
  timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: false });

pollutionRecordSchema.index({ 'location.name': 1, timestamp: -1 });
pollutionRecordSchema.index({ timestamp: -1 });

module.exports = mongoose.model('PollutionRecord', pollutionRecordSchema);

const mongoose = require('mongoose');

const sensorSchema = new mongoose.Schema({
  sensorId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { type: String, default: 'PMS5003+MQ135' },
  location: {
    name: String,
    city: { type: String, default: 'Delhi' },
    lat: Number,
    lng: Number,
    zone: String
  },
  status: { type: String, enum: ['online', 'offline', 'maintenance'], default: 'online' },
  lastReading: {
    aqi: Number,
    pm25: Number,
    timestamp: Date
  },
  batteryLevel: { type: Number, min: 0, max: 100, default: 100 },
  firmware: { type: String, default: 'v2.4.1' },
  installedAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Sensor', sensorSchema);

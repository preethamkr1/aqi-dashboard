const express = require('express');
const router = express.Router();
const User = require('../models/User');
const PollutionRecord = require('../models/PollutionRecord');
const Alert = require('../models/Alert');
const Sensor = require('../models/Sensor');
const { protect, adminOnly } = require('../middleware/auth');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [totalUsers, totalSensors, activeAlerts, totalRecords] = await Promise.all([
      User.countDocuments(),
      Sensor.countDocuments(),
      Alert.countDocuments({ status: 'active' }),
      PollutionRecord.countDocuments()
    ]);

    const onlineSensors = await Sensor.countDocuments({ status: 'online' });
    const locations = await PollutionRecord.distinct('location.name');
    const latestPromises = locations.map(n => PollutionRecord.findOne({ 'location.name': n }).sort({ timestamp: -1 }).lean());
    const latest = (await Promise.all(latestPromises)).filter(Boolean);
    const avgAQI = latest.length > 0 ? Math.round(latest.reduce((s, r) => s + r.aqi, 0) / latest.length) : 0;

    res.json({ success: true, stats: {
      totalUsers, totalSensors, onlineSensors, activeAlerts,
      totalRecords, citiesMonitored: locations.length, avgAQI
    }});
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const users = await User.find().select('-password').sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit)).lean();
    const total = await User.countDocuments();
    res.json({ success: true, total, page: Number(page), data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/admin/users/:id — update role or subscription
router.put('/users/:id', async (req, res) => {
  try {
    const { role, subscription, isActive } = req.body;
    const update = {};
    if (role) update.role = role;
    if (subscription) update.subscription = subscription;
    if (typeof isActive !== 'undefined') update.isActive = isActive;
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/sensors
router.get('/sensors', async (req, res) => {
  try {
    const sensors = await Sensor.find().sort({ 'location.name': 1 }).lean();
    res.json({ success: true, count: sensors.length, data: sensors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/admin/sensors/:id
router.put('/sensors/:id', async (req, res) => {
  try {
    const { status, batteryLevel } = req.body;
    const update = { updatedAt: new Date() };
    if (status) update.status = status;
    if (batteryLevel !== undefined) update.batteryLevel = batteryLevel;
    const sensor = await Sensor.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!sensor) return res.status(404).json({ success: false, message: 'Sensor not found' });
    res.json({ success: true, data: sensor });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/reports — 24h summary per zone
router.get('/reports', async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 3600 * 1000);
    const locations = await PollutionRecord.distinct('location.name');
    const reports = [];

    for (const name of locations) {
      const records = await PollutionRecord.find({ 'location.name': name, timestamp: { $gte: since } }).lean();
      if (!records.length) continue;
      const aqis = records.map(r => r.aqi);
      const avg = Math.round(aqis.reduce((a, b) => a + b, 0) / aqis.length);
      const max = Math.max(...aqis);
      const min = Math.min(...aqis);
      const loc = records[0].location;
      const avgPM25 = Math.round(records.reduce((s, r) => s + r.pm25, 0) / records.length);
      const avgPM10 = Math.round(records.reduce((s, r) => s + r.pm10, 0) / records.length);
      reports.push({ location: name, city: loc.city, zone: loc.zone, avgAQI: avg, maxAQI: max, minAQI: min, avgPM25, avgPM10, readings: records.length });
    }

    res.json({ success: true, generated: new Date(), period: '24h', data: reports });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

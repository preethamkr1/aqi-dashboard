const express = require('express');
const router = express.Router();

const PollutionRecord = require('../models/PollutionRecord');
const { predictAQI } = require('../utils/aiPrediction');
const { getHealthAdvice } = require('../utils/aqi');


// ======================================================
// GET /api/pollution/latest
// ======================================================
router.get('/latest', async (req, res) => {

  try {

    const locations = await PollutionRecord.distinct('location.name');

    if (!locations.length) {
      return res.json({ success: true, count: 0, data: [] });
    }

    const records = await Promise.all(
      locations.map(name =>
        PollutionRecord.findOne({ 'location.name': name })
          .sort({ timestamp: -1 })
          .lean()
      )
    );

    const cleaned = records.filter(Boolean);

    cleaned.forEach(r => {
      r.health = getHealthAdvice(r.aqi);
    });

    res.json({
      success: true,
      count: cleaned.length,
      data: cleaned
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }

});


// ======================================================
// GET /api/pollution/map
// ======================================================
router.get('/map', async (req, res) => {

  try {

    const locations = await PollutionRecord.distinct('location.name');

    if (!locations.length) {
      return res.json({ success: true, data: [] });
    }

    const records = await Promise.all(
      locations.map(name =>
        PollutionRecord.findOne({ 'location.name': name })
          .sort({ timestamp: -1 })
          .select('location aqi aqiCategory pm25 pm10 no2 timestamp')
          .lean()
      )
    );

    res.json({
      success: true,
      data: records.filter(Boolean)
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }

});


// ======================================================
// GET /api/pollution/history
// ======================================================
router.get('/history', async (req, res) => {

  try {

    const { location } = req.query;

    if (!location) {
      return res.json({ success: true, count: 0, data: [] });
    }

    const records = await PollutionRecord
      .find({ 'location.name': location })
      .sort({ timestamp: -1 })
      .limit(24) // last 24 readings
      .lean();

    res.json({
      success: true,
      count: records.length,
      data: records.reverse()
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }

});


// ======================================================
// GET /api/pollution/predict
// ======================================================
router.get('/predict', async (req, res) => {

  try {

    const { location } = req.query;

    if (!location) {
      return res.json({ success: false, message: "Location required" });
    }

    const latest = await PollutionRecord
      .findOne({ 'location.name': location })
      .sort({ timestamp: -1 })
      .lean();

    if (!latest) {
      return res.json({
        success: false,
        message: "No data found"
      });
    }

    const prediction = predictAQI(latest.aqi, 24);

    res.json({
      success: true,
      location,
      currentAQI: latest.aqi,
      prediction
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }

});


// ======================================================
// GET /api/pollution/summary
// ======================================================
router.get('/summary', async (req, res) => {

  try {

    const locations = await PollutionRecord.distinct('location.name');

    if (!locations.length) {
      return res.json({
        success: true,
        summary: {},
        data: []
      });
    }

    const records = await Promise.all(
      locations.map(name =>
        PollutionRecord.findOne({ 'location.name': name })
          .sort({ timestamp: -1 })
          .lean()
      )
    );

    const cleaned = records.filter(Boolean);

    const aqiValues = cleaned.map(r => r.aqi);

    const avgAQI = Math.round(
      aqiValues.reduce((a, b) => a + b, 0) / aqiValues.length
    );

    const maxAQI = Math.max(...aqiValues);
    const minAQI = Math.min(...aqiValues);

    const worstZone = cleaned.find(r => r.aqi === maxAQI);
    const bestZone = cleaned.find(r => r.aqi === minAQI);

    res.json({
      success: true,
      summary: {
        avgAQI,
        maxAQI,
        minAQI,
        totalZones: cleaned.length,
        worstZone: worstZone?.location?.name,
        bestZone: bestZone?.location?.name
      },
      data: cleaned
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: err.message
    });

  }

});

module.exports = router;
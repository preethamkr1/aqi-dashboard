const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/alerts — active alerts (public)
router.get('/', async (req, res) => {
  try {
    const { city, status = 'active', limit = 20 } = req.query;
    const query = { status };
    if (city) query['location.city'] = city;
    const alerts = await Alert.find(query).sort({ sentAt: -1 }).limit(Number(limit)).lean();
    res.json({ success: true, count: alerts.length, data: alerts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/alerts — create manual alert (admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { severity, title, message, locationName, locationCity, aqiValue, mainPollutant, probableCause, recommendedAction, targetAudience, targetAuthority } = req.body;
    if (!severity || !title || !message) return res.status(400).json({ success: false, message: 'severity, title and message required' });

    const alert = await Alert.create({
      type: 'manual', severity, title, message,
      location: { name: locationName, city: locationCity || 'Delhi' },
      aqiValue, mainPollutant, probableCause, recommendedAction,
      targetAudience: targetAudience || 'both', targetAuthority,
      sentBy: req.user._id, status: 'active', sentAt: new Date()
    });
    res.status(201).json({ success: true, data: alert });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/alerts/:id/resolve — resolve alert (admin only)
router.put('/:id/resolve', protect, adminOnly, async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, { status: 'resolved', resolvedAt: new Date() }, { new: true });
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });
    res.json({ success: true, data: alert });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/alerts/:id (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Alert.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Alert deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

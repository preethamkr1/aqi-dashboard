const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  type: { type: String, enum: ['auto', 'manual'], default: 'auto' },
  severity: { type: String, enum: ['low', 'medium', 'high', 'emergency'], required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  location: {
    name: String,
    city: { type: String, default: 'Delhi' }
  },
  aqiValue: Number,
  mainPollutant: String,
  probableCause: String,
  recommendedAction: String,
  targetAudience: { type: String, enum: ['citizens', 'authorities', 'both'], default: 'both' },
  targetAuthority: String,
  sentBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['active', 'resolved', 'acknowledged'], default: 'active' },
  resolvedAt: Date,
  sentAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Alert', alertSchema);

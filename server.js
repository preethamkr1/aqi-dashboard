require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/pollution', require('./routes/pollution'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', time: new Date(), service: 'UPICS API v1.0' })
);

// Catch-all frontend route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/upics';
const PORT = process.env.PORT || 5000;

mongoose.connect(MONGO_URI)
.then(async () => {

  console.log('✅ MongoDB connected:', MONGO_URI);

  // Seed admin
  const User = require('./models/User');

  const adminExists = await User.findOne({ email: 'admin@upics.gov' });
  if (!adminExists) {
    await User.create({
      name: 'UPICS Admin',
      email: 'admin@upics.gov',
      password: 'admin123',
      city: 'Bangalore',
      role: 'admin',
      subscription: 'government'
    });
    console.log('✅ Admin seeded');
  }

  const citizenExists = await User.findOne({ email: 'citizen@demo.com' });
  if (!citizenExists) {
    await User.create({
      name: 'Demo Citizen',
      email: 'citizen@demo.com',
      password: 'demo123',
      city: 'Bangalore',
      role: 'citizen',
      subscription: 'free'
    });
    console.log('✅ Demo citizen seeded');
  }

  // 🔥 START REAL AQI SENSOR FETCHER
  const { startSimulator, initSensors } = require('./utils/sensorSimulator');

  await initSensors();

  // fetch every 5 minutes
  startSimulator(300000);

  console.log("🌍 Real AQI sensor fetcher started");

  // Start server
  app.listen(PORT, () => {
    console.log(`🚀 UPICS Server running at http://localhost:${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}/dashboard.html`);
    console.log(`🔐 Admin: http://localhost:${PORT}/admin.html`);
  });

})
.catch(err => {
  console.error('❌ MongoDB connection failed:', err.message);
  console.log('💡 Make sure MongoDB is running');
  process.exit(1);
});
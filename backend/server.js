require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Connect Database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/environment', require('./routes/environment'));

// Health check
app.get('/', (req, res) => {
  res.json({
    message: '🌍 Atmosync API is running!',
    endpoints: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      profile: 'GET /api/auth/profile',
      aqi: 'GET /api/environment/aqi/:lat/:lon',
      cityAqi: 'GET /api/environment/city/:cityName',
    },
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Atmosync Server running on port ${PORT}`);
  console.log(`📡 http://localhost:${PORT}\n`);
});
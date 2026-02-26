const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middleware/auth');

// ============ GET AQI + WEATHER DATA ============
router.get('/aqi/:lat/:lon', protect, async (req, res) => {
  try {
    const { lat, lon } = req.params;

    // ---------- WAQI API (Air Quality) ----------
    let aqiData = null;
    try {
      const aqiResponse = await axios.get(
        `https://api.waqi.info/feed/geo:${lat};${lon}/?token=${process.env.WAQI_API_TOKEN}`,
        { timeout: 10000 }
      );
      if (aqiResponse.data.status === 'ok') {
        aqiData = aqiResponse.data.data;
      }
    } catch (aqiErr) {
      console.error('WAQI API error:', aqiErr.message);
    }

    // ---------- OpenWeatherMap API (Weather) ----------
    let weatherData = null;
    try {
      const weatherResponse = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${process.env.OPENWEATHER_API_KEY}&units=metric`,
        { timeout: 10000 }
      );
      weatherData = weatherResponse.data;
    } catch (weatherErr) {
      console.error('OpenWeather API error:', weatherErr.message);
    }

    // ---------- OpenWeatherMap Air Pollution API ----------
    let pollutionData = null;
    try {
      const pollutionResponse = await axios.get(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${process.env.OPENWEATHER_API_KEY}`,
        { timeout: 10000 }
      );
      pollutionData = pollutionResponse.data;
    } catch (pollErr) {
      console.error('Pollution API error:', pollErr.message);
    }

    // Build response
    const response = {
      success: true,
      data: {
        aqi: aqiData
          ? {
              value: aqiData.aqi,
              station: aqiData.city ? aqiData.city.name : 'Unknown',
              dominantPollutant: aqiData.dominentpol || 'N/A',
              pollutants: {
                pm25: aqiData.iaqi?.pm25?.v || null,
                pm10: aqiData.iaqi?.pm10?.v || null,
                no2: aqiData.iaqi?.no2?.v || null,
                o3: aqiData.iaqi?.o3?.v || null,
                so2: aqiData.iaqi?.so2?.v || null,
                co: aqiData.iaqi?.co?.v || null,
              },
              time: aqiData.time?.s || null,
            }
          : null,
        weather: weatherData
          ? {
              temp: weatherData.main?.temp,
              feelsLike: weatherData.main?.feels_like,
              humidity: weatherData.main?.humidity,
              pressure: weatherData.main?.pressure,
              windSpeed: weatherData.wind?.speed,
              description: weatherData.weather?.[0]?.description,
              icon: weatherData.weather?.[0]?.icon,
              cityName: weatherData.name,
            }
          : null,
        pollution: pollutionData
          ? {
              aqiLevel: pollutionData.list?.[0]?.main?.aqi,
              components: pollutionData.list?.[0]?.components,
            }
          : null,
      },
    };

    res.json(response);
  } catch (error) {
    console.error('Environment route error:', error);
    res.status(500).json({ message: 'Failed to fetch environment data' });
  }
});

// ============ GET AQI BY CITY NAME ============
router.get('/city/:cityName', protect, async (req, res) => {
  try {
    const { cityName } = req.params;

    const aqiResponse = await axios.get(
      `https://api.waqi.info/feed/${cityName}/?token=${process.env.WAQI_API_TOKEN}`,
      { timeout: 10000 }
    );

    if (aqiResponse.data.status === 'ok') {
      res.json({ success: true, data: aqiResponse.data.data });
    } else {
      res.status(404).json({ message: 'City AQI data not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch city AQI' });
  }
});

module.exports = router;
/**
 * AQI Service
 * Handles fetching and processing air quality data from OpenWeather API
 */
const axios = require("axios");
const AqiLog = require("../models/AqiLog");
const User = require("../models/User");
const { OPENWEATHER_API_KEY } = require("../config/env");
const { startOfToday } = require("../utils/helpers");

// City coordinates lookup (extendable)
const CITY_COORDS = {
  delhi: { lat: 28.6139, lon: 77.209 },
  mumbai: { lat: 19.076, lon: 72.8777 },
  bangalore: { lat: 12.9716, lon: 77.5946 },
  chennai: { lat: 13.0827, lon: 80.2707 },
  kolkata: { lat: 22.5726, lon: 88.3639 },
  hyderabad: { lat: 17.385, lon: 78.4867 },
  pune: { lat: 18.5204, lon: 73.8567 },
  "new york": { lat: 40.7128, lon: -74.006 },
  london: { lat: 51.5074, lon: -0.1278 },
  beijing: { lat: 39.9042, lon: 116.4074 },
  tokyo: { lat: 35.6762, lon: 139.6503 },
  "los angeles": { lat: 34.0522, lon: -118.2437 },
  paris: { lat: 48.8566, lon: 2.3522 },
  sydney: { lat: -33.8688, lon: 151.2093 },
};

/**
 * Get coordinates for a city
 * Uses stored coords or OpenWeather Geocoding API
 */
async function getCityCoordinates(city) {
  const normalizedCity = city.toLowerCase().trim();

  if (CITY_COORDS[normalizedCity]) {
    return CITY_COORDS[normalizedCity];
  }

  // Fallback: Use OpenWeather Geocoding API
  try {
    const response = await axios.get(
      `http://api.openweathermap.org/geo/1.0/direct`,
      {
        params: {
          q: city,
          limit: 1,
          appid: OPENWEATHER_API_KEY,
        },
      },
    );

    if (response.data && response.data.length > 0) {
      return {
        lat: response.data[0].lat,
        lon: response.data[0].lon,
      };
    }
  } catch (error) {
    console.error(`Geocoding error for ${city}:`, error.message);
  }

  // Default to Delhi if city not found
  return CITY_COORDS["delhi"];
}

/**
 * Fetch AQI data from OpenWeather Air Pollution API
 */
async function fetchAqiData(city) {
  const coords = await getCityCoordinates(city);

  try {
    const response = await axios.get(
      `http://api.openweathermap.org/data/2.5/air_pollution`,
      {
        params: {
          lat: coords.lat,
          lon: coords.lon,
          appid: OPENWEATHER_API_KEY,
        },
      },
    );

    const data = response.data;

    if (!data || !data.list || data.list.length === 0) {
      throw new Error("No AQI data returned from API");
    }

    const pollution = data.list[0];
    const components = pollution.components;

    // OpenWeather AQI is 1-5 scale, convert to standard 0-500 scale
    const aqiMapping = { 1: 25, 2: 75, 3: 125, 4: 200, 5: 350 };
    const aqiValue = aqiMapping[pollution.main.aqi] || pollution.main.aqi;

    return {
      aqi: aqiValue,
      pm25: components.pm2_5 || 0,
      pm10: components.pm10 || 0,
      no2: components.no2 || 0,
      o3: components.o3 || 0,
      so2: components.so2 || 0,
      co: components.co || 0,
      city: city,
      coordinates: coords,
    };
  } catch (error) {
    // If API fails, return simulated data for demo purposes
    console.warn(
      `AQI API error for ${city}, using simulated data:`,
      error.message,
    );
    return generateSimulatedAqi(city);
  }
}

/**
 * Generate simulated AQI data for demo/testing
 */
function generateSimulatedAqi(city) {
  const basePm25 = 30 + Math.random() * 120;
  return {
    aqi: Math.round(basePm25 * 1.5),
    pm25: +basePm25.toFixed(1),
    pm10: +(basePm25 * 1.8 + Math.random() * 20).toFixed(1),
    no2: +(20 + Math.random() * 60).toFixed(1),
    o3: +(30 + Math.random() * 40).toFixed(1),
    so2: +(5 + Math.random() * 15).toFixed(1),
    co: +(200 + Math.random() * 400).toFixed(1),
    city: city,
    simulated: true,
  };
}

/**
 * Fetch and store AQI data for a specific user
 */
async function fetchAndStoreAqi(userId, city) {
  const aqiData = await fetchAqiData(city);

  // Create AQI log entry
  const aqiLog = await AqiLog.create({
    userId,
    city,
    aqi: aqiData.aqi,
    pm25: aqiData.pm25,
    pm10: aqiData.pm10,
    no2: aqiData.no2,
    o3: aqiData.o3,
    so2: aqiData.so2,
    co: aqiData.co,
    source: aqiData.simulated ? "simulated" : "openweather",
  });

  return { aqiData, aqiLog };
}

/**
 * Get today's AQI for a user (fetch fresh or return cached)
 */
async function getTodayAqi(userId, city) {
  const today = startOfToday();

  // Check if we already have today's data
  let todayLog = await AqiLog.findOne({
    userId,
    date: { $gte: today },
  }).sort({ date: -1 });

  if (todayLog) {
    return todayLog;
  }

  // Fetch fresh data
  const { aqiLog } = await fetchAndStoreAqi(userId, city);
  return aqiLog;
}

/**
 * Refresh AQI for all users (called by cron job)
 */
async function refreshAllUsersAqi() {
  const users = await User.find({}, "location");
  const results = [];

  for (const user of users) {
    try {
      const result = await fetchAndStoreAqi(user._id, user.location.city);
      results.push({ userId: user._id, success: true });
    } catch (error) {
      results.push({ userId: user._id, success: false, error: error.message });
    }
  }

  return results;
}

/**
 * Get AQI history for a user
 */
async function getAqiHistory(userId, days = 7) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  return AqiLog.find({
    userId,
    date: { $gte: since },
  })
    .sort({ date: -1 })
    .limit(days);
}

module.exports = {
  fetchAqiData,
  fetchAndStoreAqi,
  getTodayAqi,
  refreshAllUsersAqi,
  getAqiHistory,
  getCityCoordinates,
};

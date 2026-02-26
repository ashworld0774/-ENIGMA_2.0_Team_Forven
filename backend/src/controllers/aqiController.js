/**
 * AQI Controller
 * Handles air quality data endpoints
 */
const aqiService = require("../services/aqiService");

/**
 * GET /api/aqi/current
 * Get current AQI for authenticated user's location
 */
async function getCurrentAqi(req, res, next) {
  try {
    const city = req.user.location.city;
    const aqiLog = await aqiService.getTodayAqi(req.user._id, city);

    res.status(200).json({
      message: "Current AQI data",
      data: aqiLog,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/aqi/refresh
 * Force refresh AQI data
 */
async function refreshAqi(req, res, next) {
  try {
    const city = req.user.location.city;
    const { aqiData, aqiLog } = await aqiService.fetchAndStoreAqi(
      req.user._id,
      city,
    );

    res.status(200).json({
      message: "AQI refreshed successfully",
      data: aqiLog,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/aqi/history
 * Get AQI history for last N days
 */
async function getAqiHistory(req, res, next) {
  try {
    const days = parseInt(req.query.days) || 7;
    const history = await aqiService.getAqiHistory(req.user._id, days);

    res.status(200).json({
      message: "AQI history",
      data: history,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/aqi/fetch/:city
 * Fetch AQI for any city (no storage)
 */
async function fetchCityAqi(req, res, next) {
  try {
    const city = req.params.city;
    const aqiData = await aqiService.fetchAqiData(city);

    res.status(200).json({
      message: `AQI data for ${city}`,
      data: aqiData,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCurrentAqi,
  refreshAqi,
  getAqiHistory,
  fetchCityAqi,
};

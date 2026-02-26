/**
 * Score Controller
 * Handles lung impact score endpoints
 */
const scoreService = require("../services/scoreService");

/**
 * GET /api/scores/calculate
 * Calculate and return today's lung impact score
 */
async function calculateScore(req, res, next) {
  try {
    const result = await scoreService.calculateAndStoreScore(req.user._id);

    res.status(200).json({
      message: "Lung Impact Score calculated",
      data: {
        score: result.score.score,
        riskLevel: result.score.riskLevel,
        breakdown: result.score.breakdown,
        aqi: {
          value: result.aqi.aqi,
          pm25: result.aqi.pm25,
          pm10: result.aqi.pm10,
        },
        date: result.score.date,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/scores/today
 * Get today's score (if already calculated)
 */
async function getTodayScore(req, res, next) {
  try {
    const score = await scoreService.getTodayScore(req.user._id);

    if (!score) {
      return res.status(404).json({
        message:
          "No score calculated for today. Use /api/scores/calculate first.",
      });
    }

    res.status(200).json({
      message: "Today's score",
      data: score,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/scores/history
 * Get score history for last N days
 */
async function getScoreHistory(req, res, next) {
  try {
    const days = parseInt(req.query.days) || 7;
    const history = await scoreService.getScoreHistory(req.user._id, days);

    res.status(200).json({
      message: "Score history",
      data: history,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/scores/dashboard
 * Get complete dashboard data in single call
 */
async function getDashboardData(req, res, next) {
  try {
    // Calculate today's score (also fetches AQI)
    const todayResult = await scoreService.calculateAndStoreScore(req.user._id);

    // Get 7-day history
    const scoreHistory = await scoreService.getScoreHistory(req.user._id, 7);

    // Get AQI history
    const aqiService = require("../services/aqiService");
    const aqiHistory = await aqiService.getAqiHistory(req.user._id, 7);

    // Get alerts
    const alertService = require("../services/alertService");
    const alerts = await alertService.getUserAlerts(req.user._id, 5);
    const unreadCount = await alertService.getUnreadCount(req.user._id);

    res.status(200).json({
      message: "Dashboard data",
      data: {
        current: {
          score: todayResult.score.score,
          riskLevel: todayResult.score.riskLevel,
          breakdown: todayResult.score.breakdown,
          aqi: {
            value: todayResult.aqi.aqi,
            pm25: todayResult.aqi.pm25,
            pm10: todayResult.aqi.pm10,
            no2: todayResult.aqi.no2,
            city: todayResult.aqi.city,
          },
        },
        scoreHistory,
        aqiHistory,
        alerts: {
          recent: alerts,
          unreadCount,
        },
        user: req.user,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  calculateScore,
  getTodayScore,
  getScoreHistory,
  getDashboardData,
};

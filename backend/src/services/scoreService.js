/**
 * Score Service
 * Handles lung impact score calculations and storage
 */
const LungScore = require("../models/LungScore");
const User = require("../models/User");
const aqiService = require("./aqiService");
const alertService = require("./alertService");
const { calculateLungImpactScore } = require("../utils/lungScoreCalculator");
const { startOfToday, daysAgo } = require("../utils/helpers");

/**
 * Calculate and store today's lung impact score for a user
 */
async function calculateAndStoreScore(userId) {
  // Get user profile
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  // Get today's AQI
  const aqiLog = await aqiService.getTodayAqi(userId, user.location.city);

  // Calculate the score
  const result = calculateLungImpactScore(
    {
      age: user.age,
      weight: user.weight,
      height: user.height,
      smokingStatus: user.smokingStatus,
      asthmaHistory: user.asthmaHistory,
      dailyOutdoorHours: user.dailyOutdoorHours,
    },
    {
      pm25: aqiLog.pm25,
    },
  );

  // Check if we already have today's score
  const today = startOfToday();
  let existingScore = await LungScore.findOne({
    userId,
    date: { $gte: today },
    isPredicted: false,
  });

  if (existingScore) {
    // Update existing score
    existingScore.score = result.score;
    existingScore.riskLevel = result.riskLevel;
    existingScore.breakdown = result.breakdown;
    existingScore.aqiLogId = aqiLog._id;
    await existingScore.save();
  } else {
    // Create new score entry
    existingScore = await LungScore.create({
      userId,
      score: result.score,
      riskLevel: result.riskLevel,
      breakdown: result.breakdown,
      aqiLogId: aqiLog._id,
    });
  }

  // Check and generate alerts
  await alertService.checkAndGenerateAlerts(userId, aqiLog, existingScore);

  return {
    score: existingScore,
    aqi: aqiLog,
  };
}

/**
 * Get score history for a user
 */
async function getScoreHistory(userId, days = 7) {
  const since = daysAgo(days);

  return LungScore.find({
    userId,
    date: { $gte: since },
    isPredicted: false,
  })
    .sort({ date: 1 })
    .populate("aqiLogId", "aqi pm25 pm10");
}

/**
 * Get today's score
 */
async function getTodayScore(userId) {
  const today = startOfToday();

  return LungScore.findOne({
    userId,
    date: { $gte: today },
    isPredicted: false,
  }).populate("aqiLogId");
}

/**
 * Get last N scores
 */
async function getLastNScores(userId, n = 7) {
  return LungScore.find({
    userId,
    isPredicted: false,
  })
    .sort({ date: -1 })
    .limit(n)
    .populate("aqiLogId", "aqi pm25 pm10");
}

module.exports = {
  calculateAndStoreScore,
  getScoreHistory,
  getTodayScore,
  getLastNScores,
};

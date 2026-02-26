/**
 * Prediction Service
 * Connects to the Python FastAPI AI microservice
 * for lung impact score prediction
 */
const axios = require("axios");
const { AI_SERVICE_URL } = require("../config/env");
const LungScore = require("../models/LungScore");
const AqiLog = require("../models/AqiLog");
const { daysAgo } = require("../utils/helpers");

/**
 * Get prediction data from AI microservice
 */
async function getPrediction(userId) {
  try {
    // Gather last 7 days of data
    const scores = await LungScore.find({
      userId,
      isPredicted: false,
      date: { $gte: daysAgo(7) },
    })
      .sort({ date: 1 })
      .limit(7);

    const aqiLogs = await AqiLog.find({
      userId,
      date: { $gte: daysAgo(7) },
    })
      .sort({ date: 1 })
      .limit(7);

    // Prepare data for AI service
    const pm25Values = aqiLogs.map((log) => log.pm25);
    const scoreValues = scores.map((s) => s.score);
    const outdoorHours = scores.map((s) => s.breakdown?.outdoorHoursUsed || 2);

    // Pad arrays if less than 7 days of data
    while (pm25Values.length < 7) pm25Values.unshift(pm25Values[0] || 50);
    while (scoreValues.length < 7) scoreValues.unshift(scoreValues[0] || 30);
    while (outdoorHours.length < 7) outdoorHours.unshift(outdoorHours[0] || 2);

    // Call AI microservice
    const response = await axios.post(
      `${AI_SERVICE_URL}/predict`,
      {
        pm25_history: pm25Values,
        outdoor_hours: outdoorHours,
        score_history: scoreValues,
      },
      {
        timeout: 10000, // 10 second timeout
      },
    );

    const prediction = response.data;

    // Store predicted score
    await LungScore.create({
      userId,
      score: Math.round(prediction.predicted_score),
      riskLevel: prediction.risk_level,
      isPredicted: true,
      breakdown: {
        vulnerabilityScore: 0,
        pm25Used:
          prediction.predicted_pm25 || pm25Values[pm25Values.length - 1],
        outdoorHoursUsed: outdoorHours[outdoorHours.length - 1],
      },
    });

    return prediction;
  } catch (error) {
    console.error("AI prediction service error:", error.message);

    // Fallback: Simple moving average prediction
    return generateFallbackPrediction(userId);
  }
}

/**
 * Fallback prediction using simple moving average
 * Used when AI service is unavailable
 */
async function generateFallbackPrediction(userId) {
  const recentScores = await LungScore.find({
    userId,
    isPredicted: false,
  })
    .sort({ date: -1 })
    .limit(7);

  if (recentScores.length === 0) {
    return {
      predicted_score: 35,
      risk_level: "Moderate",
      confidence: 0.3,
      method: "default",
    };
  }

  const avgScore =
    recentScores.reduce((sum, s) => sum + s.score, 0) / recentScores.length;

  // Simple trend analysis
  const trend =
    recentScores.length >= 2
      ? recentScores[0].score - recentScores[recentScores.length - 1].score
      : 0;

  const predicted = Math.max(
    0,
    Math.min(100, Math.round(avgScore + trend * 0.3)),
  );

  let riskLevel = "Low";
  if (predicted > 60) riskLevel = "High";
  else if (predicted > 30) riskLevel = "Moderate";

  return {
    predicted_score: predicted,
    risk_level: riskLevel,
    confidence: 0.5,
    method: "moving_average_fallback",
  };
}

module.exports = {
  getPrediction,
  generateFallbackPrediction,
};

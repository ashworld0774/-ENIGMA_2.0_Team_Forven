/**
 * Alert Service
 * Implements rule-based smart alert logic
 *
 * Rules:
 * 1. AQI > 200 → Avoid outdoor activity
 * 2. LungImpactScore > 60 → High Lung Stress
 * 3. 3 consecutive days High Risk → Consider medical checkup
 */
const Alert = require("../models/Alert");
const LungScore = require("../models/LungScore");
const { daysAgo } = require("../utils/helpers");

/**
 * Check conditions and generate appropriate alerts
 */
async function checkAndGenerateAlerts(userId, aqiLog, scoreEntry) {
  const alerts = [];

  // Rule 1: AQI > 200 → Avoid outdoor activity
  if (aqiLog.aqi > 200) {
    const existingAlert = await findRecentAlert(userId, "AQI_HIGH");
    if (!existingAlert) {
      alerts.push({
        userId,
        type: "AQI_HIGH",
        severity: "danger",
        title: "⚠️ Dangerous Air Quality",
        message: `AQI is currently ${aqiLog.aqi} in ${aqiLog.city}. Avoid outdoor activities and keep windows closed. Use an air purifier if available.`,
        metadata: {
          aqiValue: aqiLog.aqi,
        },
      });
    }
  }

  // Rule 2: LungImpactScore > 60 → High Lung Stress
  if (scoreEntry.score > 60) {
    const existingAlert = await findRecentAlert(userId, "LUNG_STRESS");
    if (!existingAlert) {
      alerts.push({
        userId,
        type: "LUNG_STRESS",
        severity: "warning",
        title: "🫁 High Lung Stress Detected",
        message: `Your Lung Impact Score is ${scoreEntry.score}/100 (${scoreEntry.riskLevel} risk). Reduce outdoor exposure and consider wearing an N95 mask.`,
        metadata: {
          lungScore: scoreEntry.score,
        },
      });
    }
  }

  // Rule 3: 3 consecutive high-risk days → Medical checkup
  const consecutiveHighDays = await checkConsecutiveHighRisk(userId);
  if (consecutiveHighDays >= 3) {
    const existingAlert = await findRecentAlert(userId, "CONSECUTIVE_HIGH", 3);
    if (!existingAlert) {
      alerts.push({
        userId,
        type: "CONSECUTIVE_HIGH",
        severity: "danger",
        title: "🏥 Medical Checkup Recommended",
        message: `You've had ${consecutiveHighDays} consecutive days of high lung risk. Please consider scheduling a medical checkup with a pulmonologist.`,
        metadata: {
          consecutiveDays: consecutiveHighDays,
        },
      });
    }
  }

  // Save all new alerts
  if (alerts.length > 0) {
    await Alert.insertMany(alerts);
  }

  return alerts;
}

/**
 * Check how many consecutive days user had "High" risk
 */
async function checkConsecutiveHighRisk(userId) {
  const recentScores = await LungScore.find({
    userId,
    isPredicted: false,
    date: { $gte: daysAgo(10) },
  })
    .sort({ date: -1 })
    .limit(10);

  let consecutive = 0;
  for (const score of recentScores) {
    if (score.riskLevel === "High") {
      consecutive++;
    } else {
      break;
    }
  }

  return consecutive;
}

/**
 * Find recent alert to avoid duplicates
 */
async function findRecentAlert(userId, type, hoursBack = 12) {
  const since = new Date();
  since.setHours(since.getHours() - hoursBack);

  return Alert.findOne({
    userId,
    type,
    createdAt: { $gte: since },
  });
}

/**
 * Get alerts for a user
 */
async function getUserAlerts(userId, limit = 20) {
  return Alert.find({ userId }).sort({ createdAt: -1 }).limit(limit);
}

/**
 * Get unread alert count
 */
async function getUnreadCount(userId) {
  return Alert.countDocuments({ userId, isRead: false });
}

/**
 * Mark alert as read
 */
async function markAsRead(alertId, userId) {
  return Alert.findOneAndUpdate(
    { _id: alertId, userId },
    { isRead: true },
    { new: true },
  );
}

/**
 * Mark all alerts as read
 */
async function markAllAsRead(userId) {
  return Alert.updateMany({ userId, isRead: false }, { isRead: true });
}

module.exports = {
  checkAndGenerateAlerts,
  getUserAlerts,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
};

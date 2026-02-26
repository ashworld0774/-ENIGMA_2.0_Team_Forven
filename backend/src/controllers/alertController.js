/**
 * Alert Controller
 * Handles alert management endpoints
 */
const alertService = require("../services/alertService");

/**
 * GET /api/alerts
 * Get user's alerts
 */
async function getAlerts(req, res, next) {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const alerts = await alertService.getUserAlerts(req.user._id, limit);
    const unreadCount = await alertService.getUnreadCount(req.user._id);

    res.status(200).json({
      message: "User alerts",
      data: {
        alerts,
        unreadCount,
        total: alerts.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/alerts/:id/read
 * Mark a single alert as read
 */
async function markAsRead(req, res, next) {
  try {
    const alert = await alertService.markAsRead(req.params.id, req.user._id);

    if (!alert) {
      return res.status(404).json({ error: "Alert not found" });
    }

    res.status(200).json({
      message: "Alert marked as read",
      data: alert,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/alerts/read-all
 * Mark all alerts as read
 */
async function markAllAsRead(req, res, next) {
  try {
    await alertService.markAllAsRead(req.user._id);

    res.status(200).json({
      message: "All alerts marked as read",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAlerts,
  markAsRead,
  markAllAsRead,
};

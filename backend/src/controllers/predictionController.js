/**
 * Prediction Controller
 * Handles AI prediction endpoints
 */
const predictionService = require("../services/predictionService");

/**
 * GET /api/predictions/tomorrow
 * Get tomorrow's predicted lung impact score
 */
async function getPrediction(req, res, next) {
  try {
    const prediction = await predictionService.getPrediction(req.user._id);

    res.status(200).json({
      message: "Tomorrow's prediction",
      data: prediction,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getPrediction,
};

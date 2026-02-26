/**
 * Prediction Routes
 */
const express = require("express");
const router = express.Router();
const predictionController = require("../controllers/predictionController");
const auth = require("../middleware/auth");

router.get("/tomorrow", auth, predictionController.getPrediction);

module.exports = router;

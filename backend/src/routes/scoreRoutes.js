/**
 * Score Routes
 */
const express = require("express");
const router = express.Router();
const scoreController = require("../controllers/scoreController");
const auth = require("../middleware/auth");

router.get("/calculate", auth, scoreController.calculateScore);
router.get("/today", auth, scoreController.getTodayScore);
router.get("/history", auth, scoreController.getScoreHistory);
router.get("/dashboard", auth, scoreController.getDashboardData);

module.exports = router;

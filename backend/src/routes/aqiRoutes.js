/**
 * AQI Routes
 */
const express = require("express");
const router = express.Router();
const aqiController = require("../controllers/aqiController");
const auth = require("../middleware/auth");

router.get("/current", auth, aqiController.getCurrentAqi);
router.post("/refresh", auth, aqiController.refreshAqi);
router.get("/history", auth, aqiController.getAqiHistory);
router.get("/fetch/:city", auth, aqiController.fetchCityAqi);

module.exports = router;

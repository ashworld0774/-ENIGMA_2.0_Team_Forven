/**
 * Alert Routes
 */
const express = require("express");
const router = express.Router();
const alertController = require("../controllers/alertController");
const auth = require("../middleware/auth");

router.get("/", auth, alertController.getAlerts);
router.patch("/:id/read", auth, alertController.markAsRead);
router.patch("/read-all", auth, alertController.markAllAsRead);

module.exports = router;

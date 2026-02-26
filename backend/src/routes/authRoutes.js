/**
 * Authentication Routes
 */
const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const authController = require("../controllers/authController");
const auth = require("../middleware/auth");
const validate = require("../middleware/validate");

// Register
router.post(
  "/register",
  validate([
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
    body("age")
      .isInt({ min: 1, max: 120 })
      .withMessage("Valid age is required"),
    body("weight")
      .isFloat({ min: 20, max: 300 })
      .withMessage("Valid weight (kg) is required"),
    body("city").trim().notEmpty().withMessage("City is required"),
  ]),
  authController.register,
);

// Login
router.post(
  "/login",
  validate([
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ]),
  authController.login,
);

// Get current user
router.get("/me", auth, authController.getMe);

module.exports = router;

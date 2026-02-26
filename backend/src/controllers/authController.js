/**
 * Authentication Controller
 * Handles user registration and login
 */
const User = require("../models/User");
const { generateToken } = require("../utils/helpers");

/**
 * POST /api/auth/register
 * Register a new user
 */
async function register(req, res, next) {
  try {
    const {
      name,
      email,
      password,
      age,
      weight,
      height,
      smokingStatus,
      asthmaHistory,
      dailyOutdoorHours,
      city,
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered." });
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      password,
      age,
      weight,
      height: height || 170,
      smokingStatus: smokingStatus || false,
      asthmaHistory: asthmaHistory || false,
      dailyOutdoorHours: dailyOutdoorHours || 2,
      location: { city: city || "Delhi" },
    });

    // Generate token
    const token = generateToken(user._id);

    // Return user data (without password)
    const userData = user.toObject();
    delete userData.password;

    res.status(201).json({
      message: "Registration successful",
      token,
      user: userData,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/login
 * Authenticate user and return token
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Find user with password field
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Generate token
    const token = generateToken(user._id);

    // Return user data
    const userData = user.toObject();
    delete userData.password;

    res.status(200).json({
      message: "Login successful",
      token,
      user: userData,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/auth/me
 * Get current authenticated user
 */
async function getMe(req, res, next) {
  try {
    res.status(200).json({ user: req.user });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  getMe,
};

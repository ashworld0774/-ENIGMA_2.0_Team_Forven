/**
 * Environment Configuration
 * Centralizes all environment variables with defaults
 */
const dotenv = require("dotenv");
const path = require("path");

// Load .env file
dotenv.config({ path: path.join(__dirname, "../../.env") });

module.exports = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || "development",
  MONGODB_URI:
    process.env.MONGODB_URI || "mongodb://localhost:27017/lung_risk_platform",
  JWT_SECRET: process.env.JWT_SECRET || "default_secret_change_me",
  JWT_EXPIRE: process.env.JWT_EXPIRE || "7d",
  OPENWEATHER_API_KEY: process.env.OPENWEATHER_API_KEY || "",
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || "http://localhost:8000",
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:3000",
};

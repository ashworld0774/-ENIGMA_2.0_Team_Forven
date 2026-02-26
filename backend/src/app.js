/**
 * Express Application Setup
 * Configures middleware, routes, and error handling
 */
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const cron = require("node-cron");

const { FRONTEND_URL, NODE_ENV } = require("./config/env");
const errorHandler = require("./middleware/errorHandler");

// Import routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const aqiRoutes = require("./routes/aqiRoutes");
const scoreRoutes = require("./routes/scoreRoutes");
const alertRoutes = require("./routes/alertRoutes");
const predictionRoutes = require("./routes/predictionRoutes");

// Import services for cron jobs
const aqiService = require("./services/aqiService");

const app = express();

// ─── Security Middleware ───
app.use(helmet());

// ─── CORS Configuration ───
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ─── Rate Limiting ───
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per window
  message: { error: "Too many requests, please try again later." },
});
app.use("/api/", limiter);

// ─── Body Parser ───
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ─── Logging ───
if (NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// ─── Health Check ───
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ─── API Routes ───
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/aqi", aqiRoutes);
app.use("/api/scores", scoreRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/predictions", predictionRoutes);

// ─── 404 Handler ───
app.use("*", (req, res) => {
  res.status(404).json({ error: `Route ${req.originalUrl} not found` });
});

// ─── Global Error Handler ───
app.use(errorHandler);

// ─── Cron Jobs ───
// Auto-refresh AQI data every hour
cron.schedule("0 * * * *", async () => {
  console.log("⏰ Running hourly AQI refresh cron job...");
  try {
    await aqiService.refreshAllUsersAqi();
    console.log("✅ AQI refresh completed");
  } catch (error) {
    console.error("❌ AQI refresh cron error:", error.message);
  }
});

module.exports = app;

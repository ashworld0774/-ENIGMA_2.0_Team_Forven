/**
 * Server Entry Point
 * Initializes database connection and starts Express server
 */
const app = require("./src/app");
const connectDB = require("./src/config/db");
const { PORT } = require("./src/config/env");

// Connect to MongoDB
connectDB();

// Start server
const server = app.listen(PORT, () => {
  console.log(
    `🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`,
  );
  console.log(`📊 Dashboard: http://localhost:${PORT}`);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error(`❌ Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error(`❌ Uncaught Exception: ${err.message}`);
  process.exit(1);
});

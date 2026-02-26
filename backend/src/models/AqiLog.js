/**
 * AQI Log Model
 * Stores daily air quality index data per user location
 */
const mongoose = require("mongoose");

const aqiLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    city: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    aqi: {
      type: Number,
      required: true,
      min: 0,
    },
    pm25: {
      type: Number,
      required: true,
      min: 0,
    },
    pm10: {
      type: Number,
      required: true,
      min: 0,
    },
    no2: {
      type: Number,
      default: 0,
      min: 0,
    },
    o3: {
      type: Number,
      default: 0,
    },
    so2: {
      type: Number,
      default: 0,
    },
    co: {
      type: Number,
      default: 0,
    },
    source: {
      type: String,
      default: "openweather",
    },
  },
  {
    timestamps: true,
  },
);

// Compound index for efficient queries
aqiLogSchema.index({ userId: 1, date: -1 });
aqiLogSchema.index({ city: 1, date: -1 });

module.exports = mongoose.model("AqiLog", aqiLogSchema);

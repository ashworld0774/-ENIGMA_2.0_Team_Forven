/**
 * Lung Impact Score Model
 * Stores calculated lung health risk scores
 */
const mongoose = require("mongoose");

const lungScoreSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    riskLevel: {
      type: String,
      enum: ["Low", "Moderate", "High"],
      required: true,
    },
    // Breakdown of factors used in calculation
    breakdown: {
      vulnerabilityScore: { type: Number, default: 0 },
      ageFactor: { type: Number, default: 0 },
      smokingFactor: { type: Number, default: 0 },
      asthmaFactor: { type: Number, default: 0 },
      bmiFactor: { type: Number, default: 0 },
      pm25Used: { type: Number, default: 0 },
      outdoorHoursUsed: { type: Number, default: 0 },
    },
    // Reference to the AQI log used
    aqiLogId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AqiLog",
    },
    isPredicted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// Compound index for date-range queries
lungScoreSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model("LungScore", lungScoreSchema);

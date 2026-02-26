/**
 * Alert Model
 * Stores smart health alerts for users
 */
const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        "AQI_HIGH",
        "LUNG_STRESS",
        "CONSECUTIVE_HIGH",
        "PREDICTION_WARNING",
      ],
      required: true,
    },
    severity: {
      type: String,
      enum: ["info", "warning", "danger"],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    metadata: {
      aqiValue: Number,
      lungScore: Number,
      consecutiveDays: Number,
    },
  },
  {
    timestamps: true,
  },
);

// Index for fetching recent alerts
alertSchema.index({ userId: 1, createdAt: -1 });
alertSchema.index({ userId: 1, isRead: 1 });

module.exports = mongoose.model("Alert", alertSchema);

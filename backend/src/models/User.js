/**
 * User Model
 * Stores user profile, health data, and authentication info
 */
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // Don't return password by default
    },
    age: {
      type: Number,
      required: [true, "Age is required"],
      min: [1, "Age must be positive"],
      max: [120, "Age must be realistic"],
    },
    weight: {
      type: Number,
      required: [true, "Weight is required (in kg)"],
      min: [20, "Weight must be at least 20 kg"],
      max: [300, "Weight must be at most 300 kg"],
    },
    height: {
      type: Number,
      default: 170, // cm - used for BMI calculation
      min: [100, "Height must be at least 100 cm"],
      max: [250, "Height must be at most 250 cm"],
    },
    smokingStatus: {
      type: Boolean,
      default: false,
    },
    asthmaHistory: {
      type: Boolean,
      default: false,
    },
    dailyOutdoorHours: {
      type: Number,
      default: 2,
      min: [0, "Outdoor hours cannot be negative"],
      max: [24, "Outdoor hours cannot exceed 24"],
    },
    location: {
      city: {
        type: String,
        required: [true, "City is required for AQI tracking"],
        trim: true,
      },
      lat: { type: Number, default: null },
      lon: { type: Number, default: null },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Virtual: BMI calculation
userSchema.virtual("bmi").get(function () {
  if (this.height && this.weight) {
    const heightM = this.height / 100;
    return +(this.weight / (heightM * heightM)).toFixed(1);
  }
  return null;
});

// Pre-save: Hash password
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method: Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Index for geolocation queries
userSchema.index({ "location.city": 1 });
userSchema.index({ email: 1 });

module.exports = mongoose.model("User", userSchema);

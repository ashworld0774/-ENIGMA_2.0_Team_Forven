/**
 * User Controller
 * Handles profile management
 */
const User = require("../models/User");

/**
 * PUT /api/users/profile
 * Update user profile
 */
async function updateProfile(req, res, next) {
  try {
    const allowedUpdates = [
      "name",
      "age",
      "weight",
      "height",
      "smokingStatus",
      "asthmaHistory",
      "dailyOutdoorHours",
    ];

    const updates = {};

    for (const field of allowedUpdates) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Handle city update separately
    if (req.body.city) {
      updates["location.city"] = req.body.city;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true },
    );

    res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/users/profile
 * Get current user profile
 */
async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/users/account
 * Delete user account
 */
async function deleteAccount(req, res, next) {
  try {
    await User.findByIdAndDelete(req.user._id);
    res.status(200).json({ message: "Account deleted successfully" });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  updateProfile,
  getProfile,
  deleteAccount,
};

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// ============ REGISTER ============
router.post('/register', async (req, res) => {
  try {
    const { name, userId, password, city } = req.body;

    // Validation
    if (!name || !userId || !password || !city) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters' });
    }

    // Check existing user
    const userExists = await User.findOne({ userId: userId.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: 'User ID already taken' });
    }

    // Create user
    const user = await User.create({
      name,
      userId: userId.toLowerCase(),
      password,
      city,
    });

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        userId: user.userId,
        city: user.city,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// ============ LOGIN ============
router.post('/login', async (req, res) => {
  try {
    const { userId, password } = req.body;

    if (!userId || !password) {
      return res
        .status(400)
        .json({ message: 'User ID and Password required' });
    }

    const user = await User.findOne({ userId: userId.toLowerCase() });

    if (!user) {
      return res.status(401).json({ message: 'Invalid User ID or Password' });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid User ID or Password' });
    }

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        userId: user.userId,
        city: user.city,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// ============ GET PROFILE ============
router.get('/profile', protect, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        _id: req.user._id,
        name: req.user.name,
        userId: req.user.userId,
        city: req.user.city,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
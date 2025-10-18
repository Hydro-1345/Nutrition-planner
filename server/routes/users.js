const express = require('express');
const { authenticate } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// @desc    Get user statistics
// @route   GET /api/users/stats
// @access  Private
const getUserStats = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get user with stats
    const user = await User.findById(userId).select('stats name email');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Calculate additional stats
    const totalDays = Math.ceil((new Date() - user.createdAt) / (1000 * 60 * 60 * 24));
    const averageCaloriesPerDay = user.stats.totalCaloriesTracked / Math.max(totalDays, 1);
    const averageMealsPerDay = user.stats.totalMealsPlanned / Math.max(totalDays, 1);

    res.json({
      success: true,
      data: {
        user: {
          name: user.name,
          email: user.email,
          memberSince: user.createdAt
        },
        stats: {
          ...user.stats.toObject(),
          totalDays,
          averageCaloriesPerDay: Math.round(averageCaloriesPerDay),
          averageMealsPerDay: Math.round(averageMealsPerDay * 10) / 10
        }
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting user statistics'
    });
  }
};

// @desc    Get user preferences
// @route   GET /api/users/preferences
// @access  Private
const getUserPreferences = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const user = await User.findById(userId).select('preferences');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user.preferences
    });
  } catch (error) {
    console.error('Get user preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting user preferences'
    });
  }
};

// @desc    Update user preferences
// @route   PUT /api/users/preferences
// @access  Private
const updateUserPreferences = async (req, res) => {
  try {
    const userId = req.user._id;
    const preferences = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { preferences: { ...req.user.preferences, ...preferences } },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: user.preferences
    });
  } catch (error) {
    console.error('Update user preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating user preferences'
    });
  }
};

// Routes
router.get('/stats', authenticate, getUserStats);
router.get('/preferences', authenticate, getUserPreferences);
router.put('/preferences', authenticate, updateUserPreferences);

module.exports = router;

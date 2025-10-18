const { validationResult } = require('express-validator');
const MealPlan = require('../models/MealPlan');
const User = require('../models/User');

// @desc    Get user's meal plans
// @route   GET /api/mealplans
// @access  Private
const getMealPlans = async (req, res) => {
  try {
    const { page = 1, limit = 10, startDate, endDate, isTemplate } = req.query;
    const userId = req.user._id;

    // Build query
    const query = { userId };
    
    if (isTemplate !== undefined) {
      query.isTemplate = isTemplate === 'true';
    }
    
    if (startDate && endDate) {
      query.startDate = { $lte: new Date(endDate) };
      query.endDate = { $gte: new Date(startDate) };
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get meal plans
    const mealPlans = await MealPlan.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .select('-__v');

    // Get total count
    const total = await MealPlan.countDocuments(query);

    res.json({
      success: true,
      data: {
        mealPlans,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          total,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get meal plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting meal plans'
    });
  }
};

// @desc    Get single meal plan
// @route   GET /api/mealplans/:id
// @access  Private
const getMealPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const mealPlan = await MealPlan.findOne({ _id: id, userId });
    
    if (!mealPlan) {
      return res.status(404).json({
        success: false,
        message: 'Meal plan not found'
      });
    }

    res.json({
      success: true,
      data: mealPlan
    });
  } catch (error) {
    console.error('Get meal plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting meal plan'
    });
  }
};

// @desc    Create new meal plan
// @route   POST /api/mealplans
// @access  Private
const createMealPlan = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const userId = req.user._id;
    const mealPlanData = {
      ...req.body,
      userId
    };

    const mealPlan = new MealPlan(mealPlanData);
    await mealPlan.save();

    // Update user stats
    await User.findByIdAndUpdate(userId, {
      $inc: { 'stats.totalMealsPlanned': mealPlan.totalMeals }
    });

    res.status(201).json({
      success: true,
      message: 'Meal plan created successfully',
      data: mealPlan
    });
  } catch (error) {
    console.error('Create meal plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating meal plan'
    });
  }
};

// @desc    Update meal plan
// @route   PUT /api/mealplans/:id
// @access  Private
const updateMealPlan = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const userId = req.user._id;

    const mealPlan = await MealPlan.findOneAndUpdate(
      { _id: id, userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!mealPlan) {
      return res.status(404).json({
        success: false,
        message: 'Meal plan not found'
      });
    }

    res.json({
      success: true,
      message: 'Meal plan updated successfully',
      data: mealPlan
    });
  } catch (error) {
    console.error('Update meal plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating meal plan'
    });
  }
};

// @desc    Delete meal plan
// @route   DELETE /api/mealplans/:id
// @access  Private
const deleteMealPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const mealPlan = await MealPlan.findOneAndDelete({ _id: id, userId });

    if (!mealPlan) {
      return res.status(404).json({
        success: false,
        message: 'Meal plan not found'
      });
    }

    res.json({
      success: true,
      message: 'Meal plan deleted successfully'
    });
  } catch (error) {
    console.error('Delete meal plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting meal plan'
    });
  }
};

// @desc    Add meal to specific day
// @route   POST /api/mealplans/:id/days/:date/meals
// @access  Private
const addMealToDay = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { date } = req.params;
    const userId = req.user._id;

    const mealPlan = await MealPlan.findOne({ _id: id, userId });
    
    if (!mealPlan) {
      return res.status(404).json({
        success: false,
        message: 'Meal plan not found'
      });
    }

    await mealPlan.addMealToDay(date, req.body);

    res.json({
      success: true,
      message: 'Meal added successfully',
      data: mealPlan
    });
  } catch (error) {
    console.error('Add meal to day error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding meal to day'
    });
  }
};

// @desc    Remove meal from specific day
// @route   DELETE /api/mealplans/:id/days/:date/meals/:mealId
// @access  Private
const removeMealFromDay = async (req, res) => {
  try {
    const { id, date, mealId } = req.params;
    const userId = req.user._id;

    const mealPlan = await MealPlan.findOne({ _id: id, userId });
    
    if (!mealPlan) {
      return res.status(404).json({
        success: false,
        message: 'Meal plan not found'
      });
    }

    await mealPlan.removeMealFromDay(date, mealId);

    res.json({
      success: true,
      message: 'Meal removed successfully',
      data: mealPlan
    });
  } catch (error) {
    console.error('Remove meal from day error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error removing meal from day'
    });
  }
};

// @desc    Get public meal plans
// @route   GET /api/mealplans/public
// @access  Public
const getPublicMealPlans = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const mealPlans = await MealPlan.findPublic(parseInt(limit), skip);
    const total = await MealPlan.countDocuments({ isPublic: true });

    res.json({
      success: true,
      data: {
        mealPlans,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          total,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get public meal plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting public meal plans'
    });
  }
};

// @desc    Share meal plan
// @route   POST /api/mealplans/:id/share
// @access  Private
const shareMealPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const { expiresInDays = 30 } = req.body;
    const userId = req.user._id;

    const mealPlan = await MealPlan.findOne({ _id: id, userId });
    
    if (!mealPlan) {
      return res.status(404).json({
        success: false,
        message: 'Meal plan not found'
      });
    }

    // Generate share token
    await mealPlan.generateShareToken(expiresInDays);

    res.json({
      success: true,
      message: 'Meal plan shared successfully',
      data: {
        shareToken: mealPlan.shareToken,
        shareUrl: `${process.env.CLIENT_URL}/shared/${mealPlan.shareToken}`,
        expiresAt: mealPlan.shareExpires
      }
    });
  } catch (error) {
    console.error('Share meal plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error sharing meal plan'
    });
  }
};

// @desc    Get shared meal plan
// @route   GET /api/mealplans/shared/:token
// @access  Public
const getSharedMealPlan = async (req, res) => {
  try {
    const { token } = req.params;

    const mealPlan = await MealPlan.findOne({
      shareToken: token,
      shareExpires: { $gt: new Date() }
    }).populate('userId', 'name avatar');

    if (!mealPlan) {
      return res.status(404).json({
        success: false,
        message: 'Shared meal plan not found or expired'
      });
    }

    res.json({
      success: true,
      data: mealPlan
    });
  } catch (error) {
    console.error('Get shared meal plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting shared meal plan'
    });
  }
};

module.exports = {
  getMealPlans,
  getMealPlan,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan,
  addMealToDay,
  removeMealFromDay,
  getPublicMealPlans,
  shareMealPlan,
  getSharedMealPlan
};

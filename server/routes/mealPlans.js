const express = require('express');
const { body, param, query } = require('express-validator');
const { authenticate, optionalAuth } = require('../middleware/auth');
const {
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
} = require('../controllers/mealPlanController');

const router = express.Router();

// Validation rules
const mealPlanValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('startDate')
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  body('endDate')
    .isISO8601()
    .withMessage('End date must be a valid date'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean'),
  body('isTemplate')
    .optional()
    .isBoolean()
    .withMessage('isTemplate must be a boolean')
];

const mealValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Meal name must be between 1 and 100 characters'),
  body('type')
    .isIn(['breakfast', 'lunch', 'dinner', 'snack', 'other'])
    .withMessage('Meal type must be breakfast, lunch, dinner, snack, or other'),
  body('servingSize')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Serving size must be between 1 and 50 characters'),
  body('quantity')
    .isFloat({ min: 0.1, max: 100 })
    .withMessage('Quantity must be between 0.1 and 100'),
  body('nutrition.calories')
    .isFloat({ min: 0 })
    .withMessage('Calories must be a non-negative number'),
  body('nutrition.protein')
    .isFloat({ min: 0 })
    .withMessage('Protein must be a non-negative number'),
  body('nutrition.carbohydrates')
    .isFloat({ min: 0 })
    .withMessage('Carbohydrates must be a non-negative number'),
  body('nutrition.fat')
    .isFloat({ min: 0 })
    .withMessage('Fat must be a non-negative number')
];

const shareValidation = [
  body('expiresInDays')
    .optional()
    .isInt({ min: 1, max: 365 })
    .withMessage('Expires in days must be between 1 and 365')
];

const idValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid meal plan ID')
];

const dateValidation = [
  param('date')
    .isISO8601()
    .withMessage('Date must be a valid ISO 8601 date')
];

const mealIdValidation = [
  param('mealId')
    .isMongoId()
    .withMessage('Invalid meal ID')
];

const tokenValidation = [
  param('token')
    .isLength({ min: 32, max: 64 })
    .withMessage('Invalid share token')
];

const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO 8601 date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO 8601 date'),
  query('isTemplate')
    .optional()
    .isBoolean()
    .withMessage('isTemplate must be a boolean')
];

// Protected routes
router.get('/', authenticate, paginationValidation, getMealPlans);
router.get('/public', paginationValidation, getPublicMealPlans);
router.get('/shared/:token', tokenValidation, getSharedMealPlan);
router.get('/:id', authenticate, idValidation, getMealPlan);
router.post('/', authenticate, mealPlanValidation, createMealPlan);
router.put('/:id', authenticate, idValidation, mealPlanValidation, updateMealPlan);
router.delete('/:id', authenticate, idValidation, deleteMealPlan);
router.post('/:id/share', authenticate, idValidation, shareValidation, shareMealPlan);
router.post('/:id/days/:date/meals', authenticate, idValidation, dateValidation, mealValidation, addMealToDay);
router.delete('/:id/days/:date/meals/:mealId', authenticate, idValidation, dateValidation, mealIdValidation, removeMealFromDay);

module.exports = router;

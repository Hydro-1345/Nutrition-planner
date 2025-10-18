const express = require('express');
const { query, param } = require('express-validator');
const {
  searchNutrition,
  getFoodNutrition
} = require('../controllers/nutritionController');

const router = express.Router();

// Validation rules
const searchValidation = [
  query('q')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Search query must be between 2 and 100 characters'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('offset')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Offset must be a non-negative integer')
];

const foodIdValidation = [
  param('id')
    .notEmpty()
    .withMessage('Food ID is required')
    .isLength({ min: 1, max: 50 })
    .withMessage('Food ID must be between 1 and 50 characters')
];

// Routes
router.get('/search', searchValidation, searchNutrition);
router.get('/food/:id', foodIdValidation, getFoodNutrition);

module.exports = router;

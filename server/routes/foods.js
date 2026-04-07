const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const { listFoods, createFood } = require('../controllers/foodController');

const router = express.Router();

router.get('/', listFoods);

router.post(
  '/',
  authenticate,
  [
    body('name').trim().isLength({ min: 1, max: 120 }).withMessage('Name is required'),
    body('category').trim().isLength({ min: 1, max: 80 }).withMessage('Category is required'),
    body('avgCalories').isFloat({ min: 0 }).withMessage('avgCalories must be a number'),
    body('avgPrice').isFloat({ min: 0 }).withMessage('avgPrice must be a number'),
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    return createFood(req, res, next);
  }
);

module.exports = router;


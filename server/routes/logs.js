const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const { createLog, listLogs } = require('../controllers/logController');

const router = express.Router();

router.get('/', authenticate, listLogs);

router.post(
  '/',
  authenticate,
  [
    body('foodName').trim().isLength({ min: 1, max: 120 }).withMessage('foodName is required'),
    body('portion').optional(),
    body('calories').isFloat({ min: 0 }).withMessage('calories must be a number'),
    body('price').isFloat({ min: 0 }).withMessage('price must be a number'),
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    return createLog(req, res, next);
  }
);

module.exports = router;


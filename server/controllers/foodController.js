const Food = require('../models/Food');

async function listFoods(req, res) {
  const foods = await Food.find({}).sort({ name: 1 }).lean();
  res.json({ foods });
}

async function createFood(req, res) {
  const { name, category, avgCalories, avgPrice } = req.body;
  const food = await Food.create({
    name,
    category,
    avgCalories,
    avgPrice,
    createdBy: req.user._id,
  });
  res.status(201).json({ food });
}

module.exports = { listFoods, createFood };


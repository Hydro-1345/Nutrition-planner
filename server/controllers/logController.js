const Log = require('../models/Log');
const { costPerCalorie, dailySpend, efficiencyScore } = require('../utils/metrics');

function startOfDay(d) {
  const x = new Date(d);
  x.setUTCHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d) {
  const x = new Date(d);
  x.setUTCHours(23, 59, 59, 999);
  return x;
}

async function createLog(req, res) {
  const { foodName, portion, calories, price } = req.body;

  const created = await Log.create({
    userId: req.user._id,
    foodName,
    portion: portion ?? null,
    calories,
    price,
  });

  const dayStart = startOfDay(created.createdAt);
  const dayEnd = endOfDay(created.createdAt);

  const dayLogs = await Log.find({
    userId: req.user._id,
    createdAt: { $gte: dayStart, $lte: dayEnd },
  })
    .sort({ createdAt: -1 })
    .lean();

  const totalSpend = dailySpend(dayLogs);
  const totalCalories = dayLogs.reduce((sum, l) => sum + (Number(l.calories) || 0), 0);
  const cpc = costPerCalorie(totalSpend, totalCalories);
  const eff = efficiencyScore(totalCalories, totalSpend);

  res.status(201).json({
    log: created,
    metrics: {
      day: dayStart.toISOString().slice(0, 10),
      totalSpend,
      totalCalories,
      costPerCalorie: cpc,
      efficiency: eff,
    },
    logs: dayLogs,
  });
}

async function listLogs(req, res) {
  const date = req.query.date ? new Date(req.query.date) : new Date();
  const dayStart = startOfDay(date);
  const dayEnd = endOfDay(date);

  const logs = await Log.find({
    userId: req.user._id,
    createdAt: { $gte: dayStart, $lte: dayEnd },
  })
    .sort({ createdAt: -1 })
    .lean();

  const totalSpend = dailySpend(logs);
  const totalCalories = logs.reduce((sum, l) => sum + (Number(l.calories) || 0), 0);
  const cpc = costPerCalorie(totalSpend, totalCalories);
  const eff = efficiencyScore(totalCalories, totalSpend);

  res.json({
    day: dayStart.toISOString().slice(0, 10),
    logs,
    metrics: {
      totalSpend,
      totalCalories,
      costPerCalorie: cpc,
      efficiency: eff,
    },
  });
}

module.exports = { createLog, listLogs };


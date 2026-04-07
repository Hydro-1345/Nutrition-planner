function costPerCalorie(price, calories) {
  const p = Number(price);
  const c = Number(calories);
  if (!Number.isFinite(p) || !Number.isFinite(c) || c <= 0) return null;
  return p / c;
}

function dailySpend(logs) {
  return (logs || []).reduce((sum, l) => sum + (Number(l.price) || 0), 0);
}

function efficiencyScore(totalCalories, totalSpend) {
  const c = Number(totalCalories);
  const s = Number(totalSpend);
  if (!Number.isFinite(c) || !Number.isFinite(s) || s <= 0 || c <= 0) {
    return { score: 0, label: 'No data' };
  }

  const calPerCurrency = c / s;
  const normalized = Math.max(0, Math.min(100, (calPerCurrency / 1000) * 100));

  let label = 'Low';
  if (normalized >= 75) label = 'High';
  else if (normalized >= 45) label = 'Medium';

  return { score: Math.round(normalized), label };
}

module.exports = { costPerCalorie, dailySpend, efficiencyScore };


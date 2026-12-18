export function isValidDateKey(dateKey) {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateKey);
}

export function toNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

export function computeMealTotals(items = []) {
  return items.reduce(
    (acc, item) => ({
      calories: Math.round(acc.calories + toNumber(item.calories)),
      protein: Math.round((acc.protein + toNumber(item.protein)) * 10) / 10,
      fiber: Math.round((acc.fiber + toNumber(item.fiber)) * 10) / 10,
      carbs: Math.round((acc.carbs + toNumber(item.carbs)) * 10) / 10,
      fats: Math.round((acc.fats + toNumber(item.fats)) * 10) / 10,
    }),
    { calories: 0, protein: 0, fiber: 0, carbs: 0, fats: 0 }
  );
}

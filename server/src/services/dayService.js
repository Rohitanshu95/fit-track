import { Day } from '../models/Day.js';
import { Meal } from '../models/Meal.js';

export function sumMealItems(items = []) {
  return items.reduce(
    (acc, item) => ({
      calories: Math.round(acc.calories + (Number(item.calories) || 0)),
      protein: Number((acc.protein + (Number(item.protein) || 0)).toFixed(1)),
      fiber: Number((acc.fiber + (Number(item.fiber) || 0)).toFixed(1)),
      carbs: Number((acc.carbs + (Number(item.carbs) || 0)).toFixed(1)),
      fats: Number((acc.fats + (Number(item.fats) || 0)).toFixed(1)),
    }),
    { calories: 0, protein: 0, fiber: 0, carbs: 0, fats: 0 }
  );
}

export async function applyMealDelta(userId, date, totals, countDelta) {
  const sign = countDelta >= 0 ? 1 : -1;
  const updated = await Day.findOneAndUpdate(
    { userId, date },
    {
      $inc: {
        'totals.calories': sign * (totals.calories || 0),
        'totals.protein': sign * (totals.protein || 0),
        'totals.fiber': sign * (totals.fiber || 0),
        'totals.carbs': sign * (totals.carbs || 0),
        'totals.fats': sign * (totals.fats || 0),
        mealCount: countDelta,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  // Guard against floating-point or negative drift
  if (
    updated.mealCount <= 0 ||
    updated.totals.calories < 0 ||
    updated.totals.protein < 0
  ) {
    return recalculateDayTotals(userId, date);
  }
  return updated;
}

export async function recalculateDayTotals(userId, date) {
  const meals = await Meal.find({ userId, date }).lean();
  const totals = meals.reduce(
    (acc, meal) => ({
      calories: Math.round(acc.calories + (meal.totals?.calories || 0)),
      protein: Number((acc.protein + (meal.totals?.protein || 0)).toFixed(1)),
      fiber: Number((acc.fiber + (meal.totals?.fiber || 0)).toFixed(1)),
      carbs: Number((acc.carbs + (meal.totals?.carbs || 0)).toFixed(1)),
      fats: Number((acc.fats + (meal.totals?.fats || 0)).toFixed(1)),
    }),
    { calories: 0, protein: 0, fiber: 0, carbs: 0, fats: 0 }
  );

  return Day.findOneAndUpdate(
    { userId, date },
    { $set: { totals, mealCount: meals.length } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
}

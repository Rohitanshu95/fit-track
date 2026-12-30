import {
  ACTIVITY_FACTORS,
  CALORIE_FLOORS,
  GOAL_OFFSETS,
} from '../utils/constants.js';

export function calculateMetrics(profile) {
  const { age, sex, heightCm, weightKg, activityLevel, goal } = profile;

  const baseBmr = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = Math.round(sex === 'male' ? baseBmr + 5 : baseBmr - 161);

  const factor = ACTIVITY_FACTORS[activityLevel] || 1.2;
  const tdee = Math.round(bmr * factor);

  const offset = GOAL_OFFSETS[goal] ?? 0;
  const floor = CALORIE_FLOORS[sex] ?? 1200;
  const calories = Math.max(floor, Math.round(tdee + offset));

  const protein = Math.round(weightKg * 1.8);
  const fats = Math.round((calories * 0.25) / 9);
  const remainingKcal = Math.max(0, calories - protein * 4 - fats * 9);
  const carbs = Math.round(remainingKcal / 4);
  const fiber = Math.round((calories / 1000) * 14);
  const waterMl = Math.max(1500, Math.round((weightKg * 35) / 250) * 250);

  return {
    bmr,
    tdee,
    targets: {
      calories,
      protein,
      fiber,
      carbs,
      fats,
      waterMl,
    },
  };
}

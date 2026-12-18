import { db } from '../config/firebase.js';

export function getUserDayDoc(uid, dateKey) {
  return db.collection('users').doc(uid).collection('days').doc(dateKey);
}

export async function getFullDayLog(uid, dateKey) {
  const dayRef = getUserDayDoc(uid, dateKey);
  const [daySnap, mealsSnap, workoutsSnap] = await Promise.all([
    dayRef.get(),
    dayRef.collection('meals').orderBy('createdAt', 'desc').get(),
    dayRef.collection('workouts').orderBy('createdAt', 'desc').get(),
  ]);

  const dayData = daySnap.exists ? daySnap.data() : {};
  const meals = mealsSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  const workouts = workoutsSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  const totals = meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + (meal.totals?.calories || 0),
      protein: Math.round((acc.protein + (meal.totals?.protein || 0)) * 10) / 10,
      fiber: Math.round((acc.fiber + (meal.totals?.fiber || 0)) * 10) / 10,
      carbs: Math.round((acc.carbs + (meal.totals?.carbs || 0)) * 10) / 10,
      fats: Math.round((acc.fats + (meal.totals?.fats || 0)) * 10) / 10,
    }),
    { calories: 0, protein: 0, fiber: 0, carbs: 0, fats: 0 }
  );

  return {
    date: dateKey,
    waterMl: dayData.waterMl || 0,
    weightKg: dayData.weightKg ?? null,
    sleepHours: dayData.sleepHours ?? null,
    totals,
    meals,
    workouts,
  };
}

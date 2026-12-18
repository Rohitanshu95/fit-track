import { getFullDayLog, getUserDayDoc } from '../services/firestoreService.js';
import { isValidDateKey, toNumber } from '../utils/validators.js';

function getRecentDateKeys(endDateKey, count = 7) {
  const [year, month, day] = endDateKey.split('-').map(Number);
  const keys = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, day - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    keys.push(`${y}-${m}-${dd}`);
  }
  return keys;
}

export async function getDailyLog(req, res, next) {
  try {
    const { date } = req.params;
    if (!isValidDateKey(date)) {
      return res.status(400).json({ message: 'Invalid date format; expected YYYY-MM-DD' });
    }

    const log = await getFullDayLog(req.user.uid, date);
    return res.json(log);
  } catch (err) {
    return next(err);
  }
}

export async function updateDailyWater(req, res, next) {
  try {
    const { date } = req.params;
    if (!isValidDateKey(date)) {
      return res.status(400).json({ message: 'Invalid date format; expected YYYY-MM-DD' });
    }

    const waterMl = Math.max(0, Math.round(toNumber(req.body?.waterMl, 0)));
    const dayRef = getUserDayDoc(req.user.uid, date);
    await dayRef.set(
      { date, waterMl, updatedAt: new Date().toISOString() },
      { merge: true }
    );

    return res.json({ date, waterMl });
  } catch (err) {
    return next(err);
  }
}

export async function getWeeklySummary(req, res, next) {
  try {
    const endDate = req.query.endDate;
    if (!endDate || !isValidDateKey(endDate)) {
      return res.status(400).json({ message: 'Valid endDate (YYYY-MM-DD) is required' });
    }

    const dateKeys = getRecentDateKeys(endDate, 7);
    const days = await Promise.all(
      dateKeys.map(async (dateKey) => {
        const log = await getFullDayLog(req.user.uid, dateKey);
        return {
          date: dateKey,
          calories: log.totals.calories,
          protein: log.totals.protein,
          fiber: log.totals.fiber,
          waterMl: log.waterMl,
          workoutCount: log.workouts.length,
        };
      })
    );

    return res.json({ endDate, days });
  } catch (err) {
    return next(err);
  }
}

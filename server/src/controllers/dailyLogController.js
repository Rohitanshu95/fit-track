import { isValidDateKey } from '../utils/validators.js';

export async function getDailyLog(req, res, next) {
  try {
    const { date } = req.params;
    if (!isValidDateKey(date)) {
      return res.status(400).json({ message: 'Invalid date format; expected YYYY-MM-DD' });
    }

    return res.json({
      date,
      meals: [],
      waterMl: 0,
      weightKg: null,
      sleepHours: null,
      workouts: [],
    });
  } catch (err) {
    return next(err);
  }
}

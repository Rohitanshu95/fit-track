import { Router } from 'express';
import { z } from 'zod';
import { Day } from '../models/Day.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { isValidDateString } from '../utils/date.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const updateDaySchema = z.object({
  waterMl: z.coerce.number().min(0).max(15000).optional(),
  waterDeltaMl: z.coerce.number().min(-5000).max(5000).optional(),
  weight: z.coerce.number().min(30).max(300).nullable().optional(),
  sleep: z
    .object({
      hours: z.coerce.number().min(0).max(24).nullable().optional(),
      quality: z.enum(['poor', 'fair', 'good', 'great']).nullable().optional(),
    })
    .optional(),
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { from, to } = req.query;
    if (!isValidDateString(from) || !isValidDateString(to)) {
      return next(new AppError('Valid from and to YYYY-MM-DD dates are required', 400, 'INVALID_DATE'));
    }

    const days = await Day.find({
      userId: req.userId,
      date: { $gte: from, $lte: to },
    })
      .sort({ date: 1 })
      .lean();

    return res.json({ days });
  } catch (err) {
    return next(err);
  }
});

router.put('/:date', requireAuth, validateBody(updateDaySchema), async (req, res, next) => {
  try {
    const { date } = req.params;
    if (!isValidDateString(date)) {
      return next(new AppError('Valid YYYY-MM-DD date is required', 400, 'INVALID_DATE'));
    }

    const { waterMl, waterDeltaMl, weight, sleep } = req.validatedBody;
    const setFields = {};
    if (waterMl !== undefined) setFields.waterMl = waterMl;
    if (weight !== undefined) setFields.weight = weight;
    if (sleep !== undefined) {
      if (sleep.hours !== undefined) setFields['sleep.hours'] = sleep.hours;
      if (sleep.quality !== undefined) setFields['sleep.quality'] = sleep.quality;
    }

    let day;
    if (waterDeltaMl !== undefined) {
      day = await Day.findOneAndUpdate(
        { userId: req.userId, date },
        {
          ...(Object.keys(setFields).length ? { $set: setFields } : {}),
          $inc: { waterMl: waterDeltaMl },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      if (day.waterMl < 0) {
        day.waterMl = 0;
        await day.save();
      }
    } else {
      day = await Day.findOneAndUpdate(
        { userId: req.userId, date },
        { $set: setFields },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
    }

    return res.json({ day });
  } catch (err) {
    return next(err);
  }
});

export default router;

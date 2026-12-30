import { Router } from 'express';
import { z } from 'zod';
import { Workout } from '../models/Workout.js';
import { Day } from '../models/Day.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { isValidDateString } from '../utils/date.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const setSchema = z.object({
  reps: z.coerce.number().int().min(1).max(500),
  weightKg: z.coerce.number().min(0).max(1000),
});

const exerciseSchema = z.object({
  name: z.string().trim().min(1).max(100),
  sets: z.array(setSchema).default([]),
});

const workoutSchema = z.object({
  date: z.string().refine(isValidDateString, 'Valid YYYY-MM-DD date is required'),
  split: z.enum(['push', 'pull', 'legs', 'rest']),
  durationMin: z.coerce.number().min(0).max(600).default(0),
  exercises: z.array(exerciseSchema).default([]),
});

async function syncDayWorkoutType(userId, date) {
  const latest = await Workout.findOne({ userId, date })
    .sort({ createdAt: -1 })
    .lean();
  await Day.findOneAndUpdate(
    { userId, date },
    { $set: { workoutType: latest ? latest.split : null } },
    { upsert: true, setDefaultsOnInsert: true }
  );
}

router.post('/', requireAuth, validateBody(workoutSchema), async (req, res, next) => {
  try {
    const workout = await Workout.create({
      userId: req.userId,
      ...req.validatedBody,
    });
    await syncDayWorkoutType(req.userId, workout.date);
    return res.status(201).json({ workout });
  } catch (err) {
    return next(err);
  }
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!isValidDateString(date)) {
      return next(new AppError('Valid YYYY-MM-DD date query param is required', 400, 'INVALID_DATE'));
    }
    const workouts = await Workout.find({ userId: req.userId, date })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ workouts });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', requireAuth, validateBody(workoutSchema), async (req, res, next) => {
  try {
    const workout = await Workout.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: req.validatedBody },
      { new: true }
    );
    if (!workout) {
      return next(new AppError('Workout not found', 404, 'WORKOUT_NOT_FOUND'));
    }
    await syncDayWorkoutType(req.userId, workout.date);
    return res.json({ workout });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!workout) {
      return next(new AppError('Workout not found', 404, 'WORKOUT_NOT_FOUND'));
    }
    await syncDayWorkoutType(req.userId, workout.date);
    return res.json({ deletedId: workout._id });
  } catch (err) {
    return next(err);
  }
});

export default router;

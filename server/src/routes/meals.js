import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { Meal } from '../models/Meal.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { aiRateLimiter } from '../middleware/rateLimit.js';
import { analyzeMealImage } from '../services/aiMealService.js';
import { applyMealDelta, sumMealItems } from '../services/dayService.js';
import { isValidDateString } from '../utils/date.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const mealItemSchema = z.object({
  name: z.string().trim().min(1).max(120),
  grams: z.coerce.number().min(0),
  calories: z.coerce.number().min(0),
  protein: z.coerce.number().min(0),
  fiber: z.coerce.number().min(0).default(0),
  carbs: z.coerce.number().min(0).default(0),
  fats: z.coerce.number().min(0).default(0),
});

const createMealSchema = z.object({
  date: z.string().refine(isValidDateString, 'Valid YYYY-MM-DD date is required'),
  mealType: z.enum(['breakfast', 'lunch', 'snack', 'dinner']),
  imageUrl: z.string().max(1000).optional().default(''),
  note: z.string().max(300).optional().default(''),
  items: z.array(mealItemSchema).min(1, 'At least one food item is required'),
  aiConfidence: z.enum(['low', 'medium', 'high', 'manual']).optional().default('manual'),
});

router.post(
  '/analyze',
  requireAuth,
  aiRateLimiter,
  upload.single('image'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return next(new AppError('Meal photo is required for AI analysis', 400, 'NO_FILE'));
      }
      const { note = '', mealType = 'lunch' } = req.body;
      const result = await analyzeMealImage({
        buffer: req.file.buffer,
        mimeType: req.file.mimetype,
        note: String(note).slice(0, 300),
        mealType: String(mealType),
      });
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  }
);

router.post('/', requireAuth, validateBody(createMealSchema), async (req, res, next) => {
  try {
    const { date, mealType, imageUrl, note, items, aiConfidence } = req.validatedBody;
    const totals = sumMealItems(items);

    const meal = await Meal.create({
      userId: req.userId,
      date,
      mealType,
      imageUrl,
      note,
      items,
      totals,
      aiConfidence,
    });

    const day = await applyMealDelta(req.userId, date, totals, 1);
    return res.status(201).json({ meal, day });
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

    const meals = await Meal.find({ userId: req.userId, date })
      .sort({ createdAt: 1 })
      .lean();

    return res.json({ meals });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const meal = await Meal.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!meal) {
      return next(new AppError('Meal not found', 404, 'MEAL_NOT_FOUND'));
    }

    const day = await applyMealDelta(req.userId, meal.date, meal.totals, -1);
    return res.json({ deletedId: meal._id, day });
  } catch (err) {
    return next(err);
  }
});

export default router;

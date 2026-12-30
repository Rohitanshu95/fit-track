import { Router } from 'express';
import { z } from 'zod';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { calculateMetrics } from '../services/tdeeService.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const profileSchema = z.object({
  age: z.coerce.number().int().min(13).max(120),
  sex: z.enum(['male', 'female']),
  heightCm: z.coerce.number().min(100).max(250),
  weightKg: z.coerce.number().min(30).max(300),
  activityLevel: z.enum([
    'sedentary',
    'light',
    'moderate',
    'very_active',
    'extra_active',
  ]),
  goal: z.enum(['cut', 'maintain', 'bulk']),
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return next(new AppError('User not found', 404, 'USER_NOT_FOUND'));
    }
    return res.json({ user: user.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
});

router.put('/', requireAuth, validateBody(profileSchema), async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return next(new AppError('User not found', 404, 'USER_NOT_FOUND'));
    }

    const profile = req.validatedBody;
    const { bmr, tdee, targets } = calculateMetrics(profile);

    user.profile = profile;
    user.bmr = bmr;
    user.tdee = tdee;
    user.targets = targets;
    await user.save();

    return res.json({ user: user.toSafeJSON() });
  } catch (err) {
    return next(err);
  }
});

export default router;

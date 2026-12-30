import { Router } from 'express';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Day } from '../models/Day.js';
import { Meal } from '../models/Meal.js';
import { Workout } from '../models/Workout.js';
import { ChatMessage } from '../models/ChatMessage.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { aiRateLimiter } from '../middleware/rateLimit.js';
import { generateCoachReply } from '../services/aiCoachService.js';
import { getDateRange, isValidDateString } from '../utils/date.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();
const DAILY_CHAT_LIMIT = 5;

function buildSession(used) {
  return {
    used,
    limit: DAILY_CHAT_LIMIT,
    remaining: Math.max(0, DAILY_CHAT_LIMIT - used),
  };
}

const chatBodySchema = z.object({
  date: z.string().refine(isValidDateString, 'Valid YYYY-MM-DD date is required'),
  message: z.string().trim().min(1, 'Message cannot be empty').max(1000),
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!isValidDateString(date)) {
      return next(new AppError('Valid YYYY-MM-DD date query param is required', 400, 'INVALID_DATE'));
    }

    const messages = await ChatMessage.find({ userId: req.userId, date })
      .sort({ createdAt: 1 })
      .lean();

    const used = messages.filter((m) => m.role === 'user').length;
    return res.json({ messages, session: buildSession(used) });
  } catch (err) {
    return next(err);
  }
});

router.post('/', requireAuth, aiRateLimiter, validateBody(chatBodySchema), async (req, res, next) => {
  try {
    const { date, message } = req.validatedBody;
    const usedCount = await ChatMessage.countDocuments({
      userId: req.userId,
      date,
      role: 'user',
    });
    if (usedCount >= DAILY_CHAT_LIMIT) {
      return next(
        new AppError(
          `Daily Coach limit reached (${DAILY_CHAT_LIMIT}/${DAILY_CHAT_LIMIT} messages used for this day).`,
          429,
          'CHAT_DAILY_LIMIT'
        )
      );
    }

    const { from, to } = getDateRange(date, 7);

    const [user, todayDay, todayMeals, weekDays, recentWorkouts, recentThread] =
      await Promise.all([
        User.findById(req.userId).lean(),
        Day.findOne({ userId: req.userId, date }).lean(),
        Meal.find({ userId: req.userId, date }).sort({ createdAt: 1 }).lean(),
        Day.find({ userId: req.userId, date: { $gte: from, $lte: to } })
          .sort({ date: 1 })
          .lean(),
        Workout.find({ userId: req.userId, date: { $gte: from, $lte: to } })
          .sort({ date: -1, createdAt: -1 })
          .limit(10)
          .lean(),
        ChatMessage.find({ userId: req.userId, date })
          .sort({ createdAt: -1 })
          .limit(10)
          .lean(),
      ]);

    if (!user) {
      return next(new AppError('User not found', 404, 'USER_NOT_FOUND'));
    }

    const history = recentThread.reverse();

    const replyText = await generateCoachReply({
      user,
      date,
      todayDay,
      todayMeals,
      weekDays,
      recentWorkouts,
      history,
      userMessage: message,
    });

    const [userMsg, assistantMsg] = await ChatMessage.create([
      { userId: req.userId, date, role: 'user', content: message },
      { userId: req.userId, date, role: 'assistant', content: replyText },
    ]);

    return res.status(201).json({
      userMessage: userMsg,
      assistantMessage: assistantMsg,
      session: buildSession(usedCount + 1),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;

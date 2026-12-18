import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getDailyLog, getWeeklySummary, updateDailyWater } from '../controllers/dailyLogController.js';

const router = Router();

router.get('/weekly', requireAuth, getWeeklySummary);
router.get('/:date', requireAuth, getDailyLog);
router.patch('/:date/water', requireAuth, updateDailyWater);

export default router;

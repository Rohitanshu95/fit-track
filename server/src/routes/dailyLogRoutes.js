import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getDailyLog } from '../controllers/dailyLogController.js';

const router = Router();

router.get('/:date', requireAuth, getDailyLog);

export default router;

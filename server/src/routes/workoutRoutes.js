import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { logWorkout } from '../controllers/workoutController.js';

const router = Router();

router.post('/', requireAuth, logWorkout);

export default router;

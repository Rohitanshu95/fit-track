import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { deleteWorkout, logWorkout } from '../controllers/workoutController.js';

const router = Router();

router.post('/', requireAuth, logWorkout);
router.delete('/:date/:workoutId', requireAuth, deleteWorkout);

export default router;

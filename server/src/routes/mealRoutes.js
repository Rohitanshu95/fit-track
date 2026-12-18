import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { uploadMealPhoto } from '../middleware/upload.js';
import { analyzeMealPhoto, saveMeal } from '../controllers/mealController.js';

const router = Router();

router.post('/analyze', requireAuth, uploadMealPhoto.single('photo'), analyzeMealPhoto);
router.post('/', requireAuth, saveMeal);

export default router;

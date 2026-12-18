import { estimateMealFromPhoto } from '../services/visionService.js';
import { getUserDayDoc } from '../services/firestoreService.js';
import { computeMealTotals, isValidDateKey, toNumber } from '../utils/validators.js';

export async function analyzeMealPhoto(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Meal photo is required' });
    }

    const result = await estimateMealFromPhoto({
      imageBuffer: req.file.buffer,
      mimeType: req.file.mimetype,
      note: req.body?.note || '',
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

export async function saveMeal(req, res, next) {
  try {
    const { date, title, note = '', photoUrl = null, items = [] } = req.body || {};
    if (!date || !isValidDateKey(date)) {
      return res.status(400).json({ message: 'Valid date (YYYY-MM-DD) is required' });
    }

    const sanitizedItems = (Array.isArray(items) ? items : []).map((item) => ({
      name: String(item.name || 'Food item').trim(),
      grams: toNumber(item.grams),
      calories: toNumber(item.calories),
      protein: toNumber(item.protein),
      fiber: toNumber(item.fiber),
      carbs: toNumber(item.carbs),
      fats: toNumber(item.fats),
    }));

    const totals = computeMealTotals(sanitizedItems);
    const mealData = {
      title: String(title || 'Meal').trim(),
      note: String(note || '').trim(),
      photoUrl: photoUrl || null,
      items: sanitizedItems,
      totals,
      createdAt: new Date().toISOString(),
    };

    const dayRef = getUserDayDoc(req.user.uid, date);
    await dayRef.set({ date }, { merge: true });
    const docRef = await dayRef.collection('meals').add(mealData);

    return res.status(201).json({ id: docRef.id, ...mealData });
  } catch (err) {
    return next(err);
  }
}

export async function deleteMeal(req, res, next) {
  try {
    const { date, mealId } = req.params;
    if (!isValidDateKey(date) || !mealId) {
      return res.status(400).json({ message: 'Valid date and mealId are required' });
    }

    await getUserDayDoc(req.user.uid, date).collection('meals').doc(mealId).delete();
    return res.json({ deleted: true, id: mealId });
  } catch (err) {
    return next(err);
  }
}

import { getUserDayDoc } from '../services/firestoreService.js';
import { isValidDateKey, toNumber } from '../utils/validators.js';

export async function logWorkout(req, res, next) {
  try {
    const { date, exercise, sets, reps, weightKg, notes = '' } = req.body || {};
    if (!date || !isValidDateKey(date)) {
      return res.status(400).json({ message: 'Valid date (YYYY-MM-DD) is required' });
    }
    if (!exercise || !String(exercise).trim()) {
      return res.status(400).json({ message: 'Exercise name is required' });
    }

    const workoutData = {
      exercise: String(exercise).trim(),
      sets: toNumber(sets),
      reps: toNumber(reps),
      weightKg: toNumber(weightKg),
      notes: String(notes || '').trim(),
      createdAt: new Date().toISOString(),
    };

    const dayRef = getUserDayDoc(req.user.uid, date);
    await dayRef.set({ date }, { merge: true });
    const docRef = await dayRef.collection('workouts').add(workoutData);

    return res.status(201).json({ id: docRef.id, ...workoutData });
  } catch (err) {
    return next(err);
  }
}

export async function deleteWorkout(req, res, next) {
  try {
    const { date, workoutId } = req.params;
    if (!isValidDateKey(date) || !workoutId) {
      return res.status(400).json({ message: 'Valid date and workoutId are required' });
    }

    await getUserDayDoc(req.user.uid, date).collection('workouts').doc(workoutId).delete();
    return res.json({ deleted: true, id: workoutId });
  } catch (err) {
    return next(err);
  }
}

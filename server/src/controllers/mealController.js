import { estimateMealFromPhoto } from '../services/visionService.js';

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
    return res.status(201).json({
      message: 'Meal saved (stub)',
      meal: req.body,
    });
  } catch (err) {
    return next(err);
  }
}

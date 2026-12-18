export async function logWorkout(req, res, next) {
  try {
    return res.status(201).json({
      message: 'Workout logged (stub)',
      workout: req.body,
    });
  } catch (err) {
    return next(err);
  }
}

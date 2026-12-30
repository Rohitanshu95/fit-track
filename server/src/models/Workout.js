import mongoose from 'mongoose';

const setSchema = new mongoose.Schema(
  {
    reps: { type: Number, required: true, min: 1, max: 500 },
    weightKg: { type: Number, required: true, min: 0, max: 1000 },
  },
  { _id: false }
);

const exerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    sets: { type: [setSchema], default: [] },
  },
  { _id: false }
);

const workoutSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: { type: String, required: true },
    split: {
      type: String,
      enum: ['push', 'pull', 'legs', 'rest'],
      required: true,
    },
    durationMin: { type: Number, min: 0, max: 600, default: 0 },
    exercises: { type: [exerciseSchema], default: [] },
  },
  { timestamps: true }
);

workoutSchema.index({ userId: 1, date: 1 });

export const Workout = mongoose.model('Workout', workoutSchema);

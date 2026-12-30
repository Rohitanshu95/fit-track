import mongoose from 'mongoose';

const totalsSchema = new mongoose.Schema(
  {
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    fiber: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fats: { type: Number, default: 0 },
  },
  { _id: false }
);

const sleepSchema = new mongoose.Schema(
  {
    hours: { type: Number, min: 0, max: 24, default: null },
    quality: {
      type: String,
      enum: ['poor', 'fair', 'good', 'great', null],
      default: null,
    },
  },
  { _id: false }
);

const daySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: { type: String, required: true },
    totals: { type: totalsSchema, default: () => ({}) },
    mealCount: { type: Number, default: 0 },
    waterMl: { type: Number, default: 0, min: 0 },
    weight: { type: Number, min: 30, max: 300, default: null },
    sleep: { type: sleepSchema, default: () => ({}) },
    workoutType: {
      type: String,
      enum: ['push', 'pull', 'legs', 'rest', null],
      default: null,
    },
  },
  { timestamps: true }
);

daySchema.index({ userId: 1, date: 1 }, { unique: true });

export const Day = mongoose.model('Day', daySchema);

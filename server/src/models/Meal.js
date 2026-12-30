import mongoose from 'mongoose';

const mealItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    grams: { type: Number, required: true, min: 0 },
    calories: { type: Number, required: true, min: 0 },
    protein: { type: Number, required: true, min: 0 },
    fiber: { type: Number, required: true, min: 0 },
    carbs: { type: Number, required: true, min: 0 },
    fats: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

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

const mealSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: { type: String, required: true },
    mealType: {
      type: String,
      enum: ['breakfast', 'lunch', 'snack', 'dinner'],
      required: true,
    },
    imageUrl: { type: String, default: '' },
    note: { type: String, default: '', maxlength: 300 },
    items: { type: [mealItemSchema], required: true },
    totals: { type: totalsSchema, required: true },
    aiConfidence: {
      type: String,
      enum: ['low', 'medium', 'high', 'manual'],
      default: 'manual',
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

mealSchema.index({ userId: 1, date: 1 });

export const Meal = mongoose.model('Meal', mealSchema);

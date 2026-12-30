import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    age: { type: Number, min: 13, max: 120 },
    sex: { type: String, enum: ['male', 'female'] },
    heightCm: { type: Number, min: 100, max: 250 },
    weightKg: { type: Number, min: 30, max: 300 },
    activityLevel: {
      type: String,
      enum: ['sedentary', 'light', 'moderate', 'very_active', 'extra_active'],
    },
    goal: { type: String, enum: ['cut', 'maintain', 'bulk'] },
  },
  { _id: false }
);

const targetsSchema = new mongoose.Schema(
  {
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    fiber: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fats: { type: Number, default: 0 },
    waterMl: { type: Number, default: 2500 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    profile: { type: profileSchema, default: undefined },
    bmr: { type: Number, default: 0 },
    tdee: { type: Number, default: 0 },
    targets: { type: targetsSchema, default: () => ({}) },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    profile: this.profile || null,
    bmr: this.bmr,
    tdee: this.tdee,
    targets: this.targets,
    onboarded: Boolean(this.profile?.age && this.tdee > 0),
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);

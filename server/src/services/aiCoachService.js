import { getGeminiClient } from '../config/gemini.js';
import { env } from '../config/env.js';
import { CALORIE_FLOORS } from '../utils/constants.js';
import { AppError } from '../middleware/errorHandler.js';

export async function generateCoachReply({
  user,
  date,
  todayDay,
  todayMeals,
  weekDays,
  recentWorkouts,
  history,
  userMessage,
}) {
  const ai = getGeminiClient();
  if (!ai) {
    throw new AppError(
      'Coach is currently unavailable. Please try again later.',
      503,
      'AI_UNAVAILABLE'
    );
  }

  const sex = user.profile?.sex || 'female';
  const floor = CALORIE_FLOORS[sex] || 1200;

  const contextBlock = {
    date,
    profile: user.profile || null,
    bmr: user.bmr,
    tdee: user.tdee,
    targets: user.targets,
    todaySummary: todayDay
      ? {
          totals: todayDay.totals,
          mealCount: todayDay.mealCount,
          waterMl: todayDay.waterMl,
          weight: todayDay.weight,
          sleep: todayDay.sleep,
          workoutType: todayDay.workoutType,
        }
      : { totals: { calories: 0, protein: 0, fiber: 0, carbs: 0, fats: 0 }, mealCount: 0, waterMl: 0 },
    todayMeals: todayMeals.map((m) => ({
      mealType: m.mealType,
      totals: m.totals,
      items: m.items.map((i) => `${i.name} (${i.grams}g, ${i.calories} kcal, ${i.protein}g P)`),
    })),
    last7Days: weekDays.map((d) => ({
      date: d.date,
      calories: d.totals?.calories || 0,
      protein: d.totals?.protein || 0,
      weight: d.weight,
      waterMl: d.waterMl,
      workoutType: d.workoutType,
    })),
    recentWorkouts: recentWorkouts.map((w) => ({
      date: w.date,
      split: w.split,
      durationMin: w.durationMin,
      exercises: w.exercises.map((e) => `${e.name} (${e.sets.length} sets)`),
    })),
  };

  const systemInstruction = [
    'You are FitTrack Coach, a concise, practical fitness and nutrition assistant for a gym-goer.',
    'Rules:',
    '1. Answer ONLY using the supplied user data below. If data is missing for a day, say so clearly.',
    '2. Keep replies short, direct, and actionable (under 140 words unless asked for a breakdown).',
    '3. NEVER provide medical diagnoses, treatment, or medical advice. Decline politely if asked.',
    `4. NEVER recommend daily calorie intake below ${floor} kcal.`,
    '',
    'USER_DATA_JSON:',
    JSON.stringify(contextBlock),
  ].join('\n');

  const contents = [
    ...history.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  try {
    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents,
      config: {
        systemInstruction,
        temperature: 0.5,
        maxOutputTokens: 450,
      },
    });

    const text = (response.text || '').trim();
    if (!text) {
      throw new Error('Empty AI response');
    }
    return text;
  } catch (err) {
    console.error('Gemini Coach error:', err?.message || err);
    if (err instanceof AppError) throw err;
    throw new AppError(
      'Coach could not respond right now. Please try again in a moment.',
      502,
      'AI_UNAVAILABLE'
    );
  }
}

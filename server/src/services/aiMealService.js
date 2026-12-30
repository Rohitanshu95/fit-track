import { z } from 'zod';
import { getGeminiClient } from '../config/gemini.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

const aiItemSchema = z.object({
  name: z.string().min(1).max(120),
  grams: z.coerce.number().min(0).default(100),
  calories: z.coerce.number().min(0).default(0),
  protein: z.coerce.number().min(0).default(0),
  fiber: z.coerce.number().min(0).default(0),
  carbs: z.coerce.number().min(0).default(0),
  fats: z.coerce.number().min(0).default(0),
});

const aiResponseSchema = z.object({
  items: z.array(aiItemSchema).min(1),
  confidence: z.enum(['low', 'medium', 'high']).default('medium'),
});

export async function analyzeMealImage({ buffer, mimeType, note = '', mealType = 'lunch' }) {
  const ai = getGeminiClient();
  if (!ai) {
    throw new AppError(
      'AI meal analysis is unavailable (GEMINI_API_KEY not configured). You can enter items manually.',
      503,
      'AI_UNAVAILABLE'
    );
  }

  const prompt = [
    'You are an expert nutritionist specializing in Indian home-style meals, restaurant food, and gym diets.',
    `Analyze the attached ${mealType} photo and estimate each visible food item separately.`,
    note ? `User portion/context note: "${note}". Use this to refine portion sizes.` : '',
    'Return ONLY valid JSON matching this exact schema (no markdown, no explanation):',
    '{"items":[{"name":"string","grams":number,"calories":number,"protein":number,"fiber":number,"carbs":number,"fats":number}],"confidence":"low"|"medium"|"high"}',
    'Rules: one entry per distinct food item, realistic gram weights, round calories to integers and macros to 1 decimal place.',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mimeType || 'image/jpeg',
                data: buffer.toString('base64'),
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const rawText = (response.text || '').trim();
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();

    const parsedJson = JSON.parse(cleaned);
    const validated = aiResponseSchema.parse(parsedJson);
    return validated;
  } catch (err) {
    console.error('Gemini Meal Analysis error:', err?.message || err);
    if (err instanceof AppError) throw err;
    throw new AppError(
      'Could not analyze meal photo automatically. Please enter items manually.',
      502,
      'AI_PARSE_ERROR'
    );
  }
}

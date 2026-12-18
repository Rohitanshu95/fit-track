import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { buildMealAnalysisPrompt } from '../prompts/mealAnalysisPrompt.js';

const ai = env.geminiApiKey ? new GoogleGenAI({ apiKey: env.geminiApiKey }) : null;

/**
 * Estimates per-item nutrition from a meal photo buffer and optional user note using Gemini.
 */
export async function estimateMealFromPhoto({ imageBuffer, mimeType, note }) {
  if (!ai) {
    const error = new Error('GEMINI_API_KEY is not configured');
    error.status = 500;
    throw error;
  }

  const prompt = buildMealAnalysisPrompt(note);

  const response = await ai.models.generateContent({
    model: env.geminiModel,
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType,
              data: imageBuffer.toString('base64'),
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: 'application/json',
    },
  });

  const parsed = JSON.parse(response.text || '{"items":[]}');
  return {
    items: Array.isArray(parsed.items) ? parsed.items : [],
  };
}

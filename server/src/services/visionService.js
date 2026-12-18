import { buildMealAnalysisPrompt } from '../prompts/mealAnalysisPrompt.js';

/**
 * Estimates per-item nutrition from a meal photo buffer and optional user note.
 */
export async function estimateMealFromPhoto({ imageBuffer, mimeType, note }) {
  const prompt = buildMealAnalysisPrompt(note);

  // TODO: Integrate your Vision AI SDK/endpoint using env.visionAiApiKey
  return {
    promptUsed: prompt,
    mimeType,
    imageSizeBytes: imageBuffer?.length ?? 0,
    items: [],
  };
}

/**
 * System prompt for Vision AI meal estimation, tuned for Indian home-style meals
 * (rotis, dal, sabzi, rice, curd, mixed plates) and user portion notes.
 */
export function buildMealAnalysisPrompt(userNote = '') {
  const noteSection = userNote
    ? `\nUser portion note: "${userNote}". Prioritize these quantities when estimating.`
    : '';

  return [
    'You are a nutrition estimation assistant specializing in Indian home-style meals and mixed plates.',
    'Identify every visible food item (e.g., roti/chapati, dal, sabzi, rice, paneer, curd, salad).',
    'Return strict JSON with an "items" array where each item has:',
    '{ "name": string, "grams": number, "calories": number, "protein": number, "fiber": number, "carbs": number, "fats": number }.',
    'Keep numbers realistic; the user will review and edit before saving.',
    noteSection,
  ]
    .filter(Boolean)
    .join('\n');
}

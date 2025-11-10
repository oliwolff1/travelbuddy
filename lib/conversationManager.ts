import { ConversationStage, Preferences, Question } from './types';
import { QUESTIONS, GREETING_MESSAGE } from './constants';

/**
 * Determine the current conversation stage based on preferences
 */
export function determineStage(preferences: Preferences): ConversationStage {
  // Check each required preference in order
  if (!preferences.city) {
    return ConversationStage.ASKING_CITY;
  }

  if (!preferences.days) {
    return ConversationStage.ASKING_DAYS;
  }

  if (!preferences.cuisines || preferences.cuisines.length === 0) {
    return ConversationStage.ASKING_CUISINES;
  }

  if (!preferences.budget) {
    return ConversationStage.ASKING_BUDGET;
  }

  if (!preferences.dietary || preferences.dietary.length === 0) {
    return ConversationStage.ASKING_DIETARY;
  }

  if (!preferences.meals || preferences.meals.length === 0) {
    return ConversationStage.ASKING_MEALS;
  }

  if (!preferences.vibe) {
    return ConversationStage.ASKING_VIBE;
  }

  // All preferences collected
  return ConversationStage.SEARCHING;
}

/**
 * Get the next question to ask based on current stage
 */
export function getNextQuestion(stage: ConversationStage): Question | null {
  return QUESTIONS.find(q => q.stage === stage) || null;
}

/**
 * Validate if all required preferences are collected
 */
export function arePreferencesComplete(preferences: Preferences): boolean {
  return !!(
    preferences.city &&
    preferences.days &&
    preferences.cuisines &&
    preferences.cuisines.length > 0 &&
    preferences.budget &&
    preferences.dietary &&
    preferences.dietary.length > 0 &&
    preferences.meals &&
    preferences.meals.length > 0 &&
    preferences.vibe
  );
}

/**
 * Update preferences with user input
 */
export function updatePreferences(
  preferences: Preferences,
  stage: ConversationStage,
  userInput: string
): Preferences {
  const updated = { ...preferences };
  const question = getNextQuestion(stage);

  if (!question) return updated;

  const key = question.preferenceKey;

  // Handle different input types
  if (question.allowMultiple) {
    // Parse comma-separated or array input
    const values = parseMultipleValues(userInput);
    updated[key] = values as any;
  } else if (key === 'days') {
    // Parse number
    const days = parseInt(userInput, 10);
    if (!isNaN(days) && days > 0) {
      updated.days = days;
    }
  } else if (key === 'cuisines') {
    // Parse cuisines (can be comma-separated or single)
    const cuisines = parseMultipleValues(userInput);
    updated.cuisines = cuisines;
  } else {
    // Simple string value
    updated[key] = userInput as any;
  }

  return updated;
}

/**
 * Parse multiple values from user input
 */
function parseMultipleValues(input: string): string[] {
  // Split by commas, semicolons, or "and"
  const values = input
    .split(/[,;]|\\band\\b/i)
    .map(v => v.trim())
    .filter(v => v.length > 0);

  return values;
}

/**
 * Build a search query summary for display
 */
export function buildQuerySummary(preferences: Preferences): string {
  const parts: string[] = [];

  if (preferences.city) {
    parts.push(`📍 ${preferences.city}`);
  }

  if (preferences.days) {
    parts.push(`📅 ${preferences.days} day${preferences.days > 1 ? 's' : ''}`);
  }

  if (preferences.cuisines && preferences.cuisines.length > 0) {
    parts.push(`🍽️ ${preferences.cuisines.join(', ')}`);
  }

  if (preferences.budget) {
    parts.push(`💰 ${preferences.budget}`);
  }

  if (preferences.dietary && preferences.dietary.length > 0 && !preferences.dietary.includes('none')) {
    parts.push(`🥗 ${preferences.dietary.join(', ')}`);
  }

  if (preferences.meals && preferences.meals.length > 0) {
    parts.push(`⏰ ${preferences.meals.join(', ')}`);
  }

  return parts.join(' • ');
}

/**
 * Parse user feedback to understand refinement intent
 */
export function parseFeedback(feedback: string): {
  type: 'price' | 'cuisine' | 'location' | 'vibe' | 'general';
  sentiment: 'negative' | 'positive' | 'neutral';
  keywords: string[];
} {
  const lowerFeedback = feedback.toLowerCase();

  // Detect feedback type
  let type: 'price' | 'cuisine' | 'location' | 'vibe' | 'general' = 'general';

  if (lowerFeedback.match(/expensive|cheap|budget|price|cost|\$/)) {
    type = 'price';
  } else if (lowerFeedback.match(/cuisine|food|italian|mexican|japanese|chinese|thai/)) {
    type = 'cuisine';
  } else if (lowerFeedback.match(/location|neighborhood|area|far|close|downtown/)) {
    type = 'location';
  } else if (lowerFeedback.match(/atmosphere|vibe|crowded|quiet|local|touristy/)) {
    type = 'vibe';
  }

  // Detect sentiment
  let sentiment: 'negative' | 'positive' | 'neutral' = 'neutral';

  if (lowerFeedback.match(/too|not|don't|avoid|skip|hate|dislike/)) {
    sentiment = 'negative';
  } else if (lowerFeedback.match(/more|love|prefer|like|want|interested/)) {
    sentiment = 'positive';
  }

  // Extract keywords
  const keywords = feedback
    .split(/\s+/)
    .filter(word => word.length > 3)
    .map(word => word.toLowerCase().replace(/[^a-z0-9]/g, ''))
    .filter(word => word.length > 0);

  return { type, sentiment, keywords };
}

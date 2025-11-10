import { Question, ConversationStage, ButtonOption } from './types';

// Greeting message
export const GREETING_MESSAGE = "Let's find great restaurants for your trip! Which city are you visiting?";

// Budget options
export const BUDGET_OPTIONS: ButtonOption[] = [
  { value: '$', label: '$', description: 'Budget-friendly, under $15 per meal' },
  { value: '$$', label: '$$', description: 'Moderate, $15-30 per meal' },
  { value: '$$$', label: '$$$', description: 'Upscale, $30-60 per meal' },
  { value: '$$$$', label: '$$$$', description: 'Fine dining, $60+ per meal' },
];

// Dietary restriction options
export const DIETARY_OPTIONS: ButtonOption[] = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'gluten-free', label: 'Gluten-Free' },
  { value: 'halal', label: 'Halal' },
  { value: 'kosher', label: 'Kosher' },
  { value: 'none', label: 'None' },
];

// Meal type options
export const MEAL_OPTIONS: ButtonOption[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'all', label: 'All Meals' },
];

// Vibe/atmosphere options
export const VIBE_OPTIONS: ButtonOption[] = [
  {
    value: 'local',
    label: 'Local Hidden Gems',
    description: 'Authentic spots where locals eat'
  },
  {
    value: 'popular',
    label: 'Popular Tourist Spots',
    description: 'Well-known restaurants with great reviews'
  },
  {
    value: 'balanced',
    label: 'Balanced Mix',
    description: 'A combination of both local and popular'
  },
];

// Popular cuisines for suggestions
export const POPULAR_CUISINES = [
  'Italian',
  'Japanese',
  'Mexican',
  'Chinese',
  'Thai',
  'Indian',
  'French',
  'Mediterranean',
  'American',
  'Korean',
  'Vietnamese',
  'Spanish',
];

// Question flow definition
export const QUESTIONS: Question[] = [
  {
    stage: ConversationStage.ASKING_CITY,
    text: "Let's find great restaurants for your trip! Which city are you visiting?",
    preferenceKey: 'city',
    allowFreeText: true,
  },
  {
    stage: ConversationStage.ASKING_DAYS,
    text: 'How many days will you be there?',
    preferenceKey: 'days',
    allowFreeText: true,
  },
  {
    stage: ConversationStage.ASKING_CUISINES,
    text: 'What cuisines do you enjoy? Or are there any you want to avoid?',
    preferenceKey: 'cuisines',
    allowFreeText: true,
  },
  {
    stage: ConversationStage.ASKING_BUDGET,
    text: "What's your budget per meal?",
    preferenceKey: 'budget',
    options: BUDGET_OPTIONS,
    allowFreeText: false,
  },
  {
    stage: ConversationStage.ASKING_DIETARY,
    text: 'Any dietary restrictions?',
    preferenceKey: 'dietary',
    options: DIETARY_OPTIONS,
    allowMultiple: true,
    allowFreeText: false,
  },
  {
    stage: ConversationStage.ASKING_MEALS,
    text: 'Which meals matter most?',
    preferenceKey: 'meals',
    options: MEAL_OPTIONS,
    allowMultiple: true,
    allowFreeText: false,
  },
  {
    stage: ConversationStage.ASKING_VIBE,
    text: 'Preference for atmosphere?',
    preferenceKey: 'vibe',
    options: VIBE_OPTIONS,
    allowFreeText: false,
  },
];

// Cache TTL (30 minutes)
export const CACHE_TTL_MS = 30 * 60 * 1000;

// Number of restaurants to return
export const RESTAURANT_COUNT = 10;

// Placeholder image URL
export const PLACEHOLDER_IMAGE = '/placeholder-restaurant.svg';

// Error messages
export const ERROR_MESSAGES = {
  API_ERROR: 'Sorry, I encountered an error searching for restaurants. Please try again.',
  RATE_LIMIT: "I've hit the search rate limit. Please wait a moment and try again.",
  NO_RESULTS: "I couldn't find any restaurants matching your criteria. Would you like to adjust your preferences?",
  INVALID_CITY: "I couldn't find that city. Could you please verify the spelling?",
  NETWORK_ERROR: 'Network error occurred. Please check your connection and try again.',
  INVALID_INPUT: 'I didn\'t quite understand that. Could you please try again?',
};

// Loading messages
export const LOADING_MESSAGES = [
  'Searching for restaurants...',
  'Finding the perfect spots...',
  'Exploring dining options...',
  'Discovering great places to eat...',
];

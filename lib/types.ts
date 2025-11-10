// Message types
export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  id: string;
}

// Conversation stage
export enum ConversationStage {
  GREETING = 'greeting',
  ASKING_CITY = 'asking_city',
  ASKING_DAYS = 'asking_days',
  ASKING_CUISINES = 'asking_cuisines',
  ASKING_BUDGET = 'asking_budget',
  ASKING_DIETARY = 'asking_dietary',
  ASKING_MEALS = 'asking_meals',
  ASKING_VIBE = 'asking_vibe',
  SEARCHING = 'searching',
  SHOWING_RESULTS = 'showing_results',
  REFINING = 'refining',
}

// User preferences
export interface Preferences {
  city?: string;
  days?: number;
  cuisines?: string[];
  budget?: string;
  dietary?: string[];
  meals?: string[];
  vibe?: string;
}

// Restaurant data
export interface Restaurant {
  name: string;
  cuisine: string;
  price: string;
  neighborhood: string;
  description: string;
  imageUrl: string;
  website?: string;
  latitude?: number;
  longitude?: number;
}

// View mode for restaurant display
export type ViewMode = 'grid' | 'map';

// API Request types
export interface ChatRequest {
  messages: Message[];
  preferences: Preferences;
  stage: ConversationStage;
}

// API Response types
export interface ChatResponse {
  message: string;
  restaurants?: Restaurant[];
  stage: ConversationStage;
  error?: string;
}

// Question button option
export interface ButtonOption {
  value: string;
  label: string;
  description?: string;
}

// Question definition
export interface Question {
  stage: ConversationStage;
  text: string;
  preferenceKey: keyof Preferences;
  options?: ButtonOption[];
  allowMultiple?: boolean;
  allowFreeText?: boolean;
}

// Session cache entry
export interface CacheEntry {
  data: Restaurant[];
  timestamp: number;
  ttl: number;
}

// Search query parameters
export interface SearchQuery {
  city: string;
  cuisines?: string[];
  budget?: string;
  dietary?: string[];
  meals?: string[];
  vibe?: string;
}

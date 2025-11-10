import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { searchRestaurants, refineRestaurantSearch, validateApiKey } from '@/lib/claudeApi';
import { parseRestaurants, validateRestaurants } from '@/lib/searchParser';
import {
  determineStage,
  getNextQuestion,
  arePreferencesComplete,
  updatePreferences,
  buildQuerySummary,
} from '@/lib/conversationManager';
import { generateCacheKey, getCached, setCache } from '@/lib/cache';
import { sanitizeInput } from '@/lib/utils';
import { geocodeLocation } from '@/lib/geocoding';
import {
  ChatRequest,
  ChatResponse,
  ConversationStage,
  Preferences,
  SearchQuery,
} from '@/lib/types';
import { ERROR_MESSAGES, LOADING_MESSAGES } from '@/lib/constants';

// Validation schema for request body
const ChatRequestSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string(),
      timestamp: z.string().transform(str => new Date(str)),
      id: z.string(),
    })
  ),
  preferences: z.object({
    city: z.string().optional(),
    days: z.number().optional(),
    cuisines: z.array(z.string()).optional(),
    budget: z.string().optional(),
    dietary: z.array(z.string()).optional(),
    meals: z.array(z.string()).optional(),
    vibe: z.string().optional(),
  }),
  stage: z.nativeEnum(ConversationStage),
});

/**
 * POST handler for chat interactions
 */
export async function POST(request: NextRequest) {
  try {
    console.log('=== API Chat Request Received ===');

    // Validate API key
    if (!validateApiKey()) {
      console.error('❌ API key not configured');
      return NextResponse.json(
        {
          error: 'API key not configured. Please set ANTHROPIC_API_KEY in environment variables.',
          stage: ConversationStage.GREETING,
        } as ChatResponse,
        { status: 500 }
      );
    }
    console.log('✓ API key validated');

    // Parse and validate request body
    const body = await request.json();
    const validatedData = ChatRequestSchema.parse(body);

    const { messages, preferences, stage } = validatedData;
    console.log('📊 Current stage:', stage);
    console.log('📝 Preferences:', JSON.stringify(preferences, null, 2));

    // Get the latest user message (except for SEARCHING stage which is auto-triggered)
    const latestUserMessage = messages[messages.length - 1];

    // For SEARCHING stage, we allow assistant messages (auto-triggered search)
    if (stage !== ConversationStage.SEARCHING && (!latestUserMessage || latestUserMessage.role !== 'user')) {
      console.error('❌ Invalid message format');
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.INVALID_INPUT,
          stage,
        } as ChatResponse,
        { status: 400 }
      );
    }

    const userInput = latestUserMessage?.role === 'user' ? sanitizeInput(latestUserMessage.content) : '';
    console.log('💬 User input:', userInput);

    // Handle different conversation stages
    // If client explicitly says SEARCHING, trust it and don't re-determine
    if (stage === ConversationStage.SEARCHING) {
      // User has provided all preferences, search for restaurants
      console.log('🔍 Starting restaurant search (client-triggered)...');
      return await handleSearch(preferences);
    }

    // For other stages, determine current stage from preferences
    const currentStage = determineStage(preferences);
    console.log('🎯 Determined stage:', currentStage);

    if (currentStage === ConversationStage.SEARCHING) {
      // User has provided all preferences, search for restaurants
      console.log('🔍 Starting restaurant search (server-determined)...');
      return await handleSearch(preferences);
    } else if (stage === ConversationStage.SHOWING_RESULTS || stage === ConversationStage.REFINING) {
      // User is providing feedback on results
      console.log('🔄 Refining search based on feedback...');
      return await handleRefinement(preferences, userInput, messages);
    } else {
      // Still collecting preferences
      console.log('❓ Continuing question flow...');
      return handleQuestionFlow(preferences, currentStage, userInput);
    }
  } catch (error) {
    console.error('API Error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.INVALID_INPUT,
          stage: ConversationStage.GREETING,
        } as ChatResponse,
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: ERROR_MESSAGES.API_ERROR,
        stage: ConversationStage.GREETING,
      } as ChatResponse,
      { status: 500 }
    );
  }
}

/**
 * Handle question flow - ask next question
 */
function handleQuestionFlow(
  preferences: Preferences,
  stage: ConversationStage,
  userInput: string
): NextResponse {
  // Update preferences with the user's answer
  const updatedPreferences = updatePreferences(preferences, stage, userInput);

  // Determine next stage
  const nextStage = determineStage(updatedPreferences);

  // If all preferences collected, trigger search
  if (nextStage === ConversationStage.SEARCHING) {
    const summary = buildQuerySummary(updatedPreferences);
    const response: ChatResponse = {
      message: `Perfect! Here's what I'm looking for:\n\n${summary}\n\nSearching for restaurants...`,
      stage: ConversationStage.SEARCHING,
    };

    return NextResponse.json(response);
  }

  // Get next question
  const nextQuestion = getNextQuestion(nextStage);

  if (!nextQuestion) {
    return NextResponse.json(
      {
        error: ERROR_MESSAGES.API_ERROR,
        stage,
      } as ChatResponse,
      { status: 500 }
    );
  }

  const response: ChatResponse = {
    message: nextQuestion.text,
    stage: nextStage,
  };

  return NextResponse.json(response);
}

/**
 * Handle restaurant search
 */
async function handleSearch(preferences: Preferences): Promise<NextResponse> {
  try {
    console.log('🍽️  === HANDLE SEARCH STARTED ===');

    if (!preferences.city) {
      console.error('❌ No city provided');
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.INVALID_INPUT,
          stage: ConversationStage.ASKING_CITY,
        } as ChatResponse,
        { status: 400 }
      );
    }

    // Check cache first
    const cacheKey = generateCacheKey({
      city: preferences.city,
      cuisines: preferences.cuisines,
      budget: preferences.budget,
      dietary: preferences.dietary,
      vibe: preferences.vibe,
    });
    console.log('🔑 Cache key:', cacheKey);

    const cached = getCached(cacheKey);
    if (cached) {
      console.log('✅ Returning cached results:', cached.length, 'restaurants');
      const response: ChatResponse = {
        message: 'Here are some great restaurants I found for you!',
        restaurants: cached,
        stage: ConversationStage.SHOWING_RESULTS,
      };

      return NextResponse.json(response);
    }
    console.log('📭 No cached results, calling Claude API...');

    // Build search query
    const searchQuery: SearchQuery = {
      city: preferences.city,
      cuisines: preferences.cuisines,
      budget: preferences.budget,
      dietary: preferences.dietary,
      meals: preferences.meals,
      vibe: preferences.vibe,
    };
    console.log('🔍 Search query:', JSON.stringify(searchQuery, null, 2));

    // Search using Claude API
    console.log('⏳ Calling Claude API (this may take 10-30 seconds)...');
    const startTime = Date.now();
    const searchResults = await searchRestaurants(searchQuery);
    const duration = Date.now() - startTime;
    console.log(`✅ Claude API responded in ${duration}ms`);
    console.log('📄 Response length:', searchResults.length, 'characters');

    // Parse restaurants
    console.log('🔬 Parsing restaurant data...');
    const restaurants = parseRestaurants(searchResults);
    console.log('✅ Parsed', restaurants.length, 'restaurants');

    // Validate results
    if (!validateRestaurants(restaurants)) {
      console.warn('⚠️  Insufficient results:', restaurants.length, 'restaurants');
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.NO_RESULTS,
          stage: ConversationStage.SHOWING_RESULTS,
        } as ChatResponse,
        { status: 200 }
      );
    }

    // Geocode restaurants to add coordinates
    console.log('🗺️  Geocoding restaurants...');
    for (const restaurant of restaurants) {
      const coords = await geocodeLocation(restaurant.neighborhood, preferences.city);
      if (coords) {
        restaurant.latitude = coords.latitude;
        restaurant.longitude = coords.longitude;
      }
    }
    const geocodedCount = restaurants.filter(r => r.latitude && r.longitude).length;
    console.log(`✅ Geocoded ${geocodedCount}/${restaurants.length} restaurants`);

    // Cache results
    setCache(cacheKey, restaurants);
    console.log('💾 Results cached');

    const response: ChatResponse = {
      message: 'Here are some great restaurants I found for you!',
      restaurants,
      stage: ConversationStage.SHOWING_RESULTS,
    };

    console.log('🎉 Sending', restaurants.length, 'restaurants to client');
    return NextResponse.json(response);
  } catch (error) {
    console.error('❌ Search error:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace');

    const errorMessage =
      error instanceof Error ? error.message : ERROR_MESSAGES.API_ERROR;

    return NextResponse.json(
      {
        error: errorMessage,
        stage: ConversationStage.SHOWING_RESULTS,
      } as ChatResponse,
      { status: 500 }
    );
  }
}

/**
 * Handle refinement based on user feedback
 */
async function handleRefinement(
  preferences: Preferences,
  feedback: string,
  messages: any[]
): Promise<NextResponse> {
  try {
    if (!preferences.city) {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.INVALID_INPUT,
          stage: ConversationStage.ASKING_CITY,
        } as ChatResponse,
        { status: 400 }
      );
    }

    // Build search query
    const searchQuery: SearchQuery = {
      city: preferences.city,
      cuisines: preferences.cuisines,
      budget: preferences.budget,
      dietary: preferences.dietary,
      meals: preferences.meals,
      vibe: preferences.vibe,
    };

    // Get previous results from messages
    const previousResults = messages
      .filter(m => m.role === 'assistant')
      .map(m => m.content)
      .join('\n');

    // Refine search using Claude API
    const searchResults = await refineRestaurantSearch(
      searchQuery,
      feedback,
      previousResults
    );

    // Parse restaurants
    const restaurants = parseRestaurants(searchResults);

    // Validate results
    if (!validateRestaurants(restaurants)) {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.NO_RESULTS,
          stage: ConversationStage.REFINING,
        } as ChatResponse,
        { status: 200 }
      );
    }

    // Geocode restaurants to add coordinates
    console.log('🗺️  Geocoding refined results...');
    for (const restaurant of restaurants) {
      const coords = await geocodeLocation(restaurant.neighborhood, preferences.city!);
      if (coords) {
        restaurant.latitude = coords.latitude;
        restaurant.longitude = coords.longitude;
      }
    }

    const response: ChatResponse = {
      message: 'Here are some different options based on your feedback!',
      restaurants,
      stage: ConversationStage.REFINING,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Refinement error:', error);

    const errorMessage =
      error instanceof Error ? error.message : ERROR_MESSAGES.API_ERROR;

    return NextResponse.json(
      {
        error: errorMessage,
        stage: ConversationStage.REFINING,
      } as ChatResponse,
      { status: 500 }
    );
  }
}

/**
 * GET handler - return API info
 */
export async function GET() {
  return NextResponse.json({
    name: 'TravelBuddy Chat API',
    version: '1.0.0',
    status: 'operational',
  });
}

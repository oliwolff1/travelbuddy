import Anthropic from '@anthropic-ai/sdk';
import { SearchQuery } from './types';
import { ERROR_MESSAGES } from './constants';

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

/**
 * Search for restaurants using Claude's web search capability
 */
export async function searchRestaurants(query: SearchQuery): Promise<string> {
  try {
    // Build the search query string
    const searchQuery = buildSearchQuery(query);

    // Create message requesting restaurant information
    const message = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: `Based on your knowledge, suggest 10 highly-rated restaurants in ${query.city}. ${searchQuery}

Please provide detailed information about each restaurant including:
- Restaurant name
- Cuisine type
- Price range (using $ symbols)
- Neighborhood/area
- A brief 1-sentence description
- Website URL (if available)

Format the response as a structured numbered list with clear sections for each restaurant. Focus on real, well-known establishments.`,
        },
      ],
    });

    // Extract text content from response
    let responseText = '';
    for (const block of message.content) {
      if (block.type === 'text') {
        responseText += block.text;
      }
    }

    return responseText;
  } catch (error) {
    console.error('Claude API Error:', error);

    // Handle specific error types
    if (error instanceof Anthropic.APIError) {
      if (error.status === 429) {
        throw new Error(ERROR_MESSAGES.RATE_LIMIT);
      }
      throw new Error(ERROR_MESSAGES.API_ERROR);
    }

    throw new Error(ERROR_MESSAGES.NETWORK_ERROR);
  }
}

/**
 * Refine search based on user feedback
 */
export async function refineRestaurantSearch(
  originalQuery: SearchQuery,
  feedback: string,
  previousResults: string
): Promise<string> {
  try {
    const searchQuery = buildSearchQuery(originalQuery);

    const message = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: `I previously suggested restaurants in ${originalQuery.city} with these criteria: ${searchQuery}

The user provided this feedback: "${feedback}"

Previous results:
${previousResults}

Please suggest 10 different restaurants that better match the user's feedback. Provide the same detailed information:
- Restaurant name
- Cuisine type
- Price range
- Neighborhood
- Brief description
- Website URL (if available)

Format as a numbered list.`,
        },
      ],
    });

    let responseText = '';
    for (const block of message.content) {
      if (block.type === 'text') {
        responseText += block.text;
      }
    }

    return responseText;
  } catch (error) {
    console.error('Claude API Error:', error);

    if (error instanceof Anthropic.APIError) {
      if (error.status === 429) {
        throw new Error(ERROR_MESSAGES.RATE_LIMIT);
      }
      throw new Error(ERROR_MESSAGES.API_ERROR);
    }

    throw new Error(ERROR_MESSAGES.NETWORK_ERROR);
  }
}

/**
 * Build search query string from preferences
 */
function buildSearchQuery(query: SearchQuery): string {
  const parts: string[] = [];

  if (query.cuisines && query.cuisines.length > 0) {
    parts.push(`Cuisines: ${query.cuisines.join(', ')}`);
  }

  if (query.budget) {
    parts.push(`Budget: ${query.budget}`);
  }

  if (query.dietary && query.dietary.length > 0 && !query.dietary.includes('none')) {
    parts.push(`Dietary: ${query.dietary.join(', ')}`);
  }

  if (query.meals && query.meals.length > 0) {
    parts.push(`Meals: ${query.meals.join(', ')}`);
  }

  if (query.vibe) {
    const vibeMap: Record<string, string> = {
      local: 'local hidden gems, authentic spots where locals eat',
      popular: 'popular tourist destinations, well-known restaurants',
      balanced: 'a balanced mix of local favorites and popular spots',
    };
    parts.push(`Atmosphere: ${vibeMap[query.vibe] || query.vibe}`);
  }

  return parts.join('. ');
}

/**
 * Validate API key is configured
 */
export function validateApiKey(): boolean {
  return !!process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY.length > 0;
}

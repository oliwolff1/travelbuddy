/**
 * Geocoding utility using OpenStreetMap Nominatim API
 * Free service with no API key required
 * Rate limit: 1 request per second
 */

interface GeocodeResult {
  latitude: number;
  longitude: number;
}

interface NominatimResponse {
  lat: string;
  lon: string;
  display_name: string;
}

// In-memory cache to avoid repeated API calls
const geocodeCache = new Map<string, GeocodeResult>();

// Rate limiting: track last request time
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1000; // 1 second between requests

/**
 * Sleep for a specified duration
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Geocode a location string (neighborhood, city) to coordinates
 * Uses OpenStreetMap Nominatim API
 */
export async function geocodeLocation(
  neighborhood: string,
  city: string
): Promise<GeocodeResult | null> {
  // Create cache key
  const cacheKey = `${neighborhood}, ${city}`.toLowerCase();

  // Check cache first
  if (geocodeCache.has(cacheKey)) {
    console.log(`✅ Geocode cache hit for: ${cacheKey}`);
    return geocodeCache.get(cacheKey)!;
  }

  try {
    // Rate limiting: ensure at least 1 second between requests
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTime;
    if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
      const waitTime = MIN_REQUEST_INTERVAL - timeSinceLastRequest;
      console.log(`⏳ Rate limiting: waiting ${waitTime}ms before geocode request`);
      await sleep(waitTime);
    }

    // Build search query
    const query = `${neighborhood}, ${city}`;
    const encodedQuery = encodeURIComponent(query);

    console.log(`🌍 Geocoding: ${query}`);

    // Make request to Nominatim API
    const url = `https://nominatim.openstreetmap.org/search?q=${encodedQuery}&format=json&limit=1`;
    lastRequestTime = Date.now();

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'TravelBuddy Restaurant App', // Nominatim requires User-Agent
      },
    });

    if (!response.ok) {
      console.error(`❌ Geocoding API error: ${response.status}`);
      return null;
    }

    const data: NominatimResponse[] = await response.json();

    if (!data || data.length === 0) {
      console.warn(`⚠️  No geocoding results for: ${query}`);
      return null;
    }

    const result: GeocodeResult = {
      latitude: parseFloat(data[0].lat),
      longitude: parseFloat(data[0].lon),
    };

    // Cache the result
    geocodeCache.set(cacheKey, result);
    console.log(`✅ Geocoded ${query}: [${result.latitude}, ${result.longitude}]`);

    return result;
  } catch (error) {
    console.error(`❌ Geocoding error for ${neighborhood}, ${city}:`, error);
    return null;
  }
}

/**
 * Geocode multiple restaurants in batch
 * Respects rate limiting by processing sequentially
 */
export async function geocodeRestaurants(
  restaurants: Array<{ neighborhood: string }>,
  city: string
): Promise<Array<GeocodeResult | null>> {
  const results: Array<GeocodeResult | null> = [];

  for (const restaurant of restaurants) {
    const result = await geocodeLocation(restaurant.neighborhood, city);
    results.push(result);
  }

  return results;
}

/**
 * Clear the geocode cache (useful for testing)
 */
export function clearGeocodeCache(): void {
  geocodeCache.clear();
}

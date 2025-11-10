import { CacheEntry, Restaurant } from './types';
import { CACHE_TTL_MS } from './constants';

// In-memory cache storage
const cache = new Map<string, CacheEntry>();

/**
 * Generate a cache key from search parameters
 */
export function generateCacheKey(params: {
  city: string;
  cuisines?: string[];
  budget?: string;
  dietary?: string[];
  vibe?: string;
}): string {
  const parts = [
    params.city.toLowerCase(),
    (params.cuisines || []).sort().join(','),
    params.budget || '',
    (params.dietary || []).sort().join(','),
    params.vibe || '',
  ];

  return parts.join('|');
}

/**
 * Get cached restaurants
 */
export function getCached(key: string): Restaurant[] | null {
  const entry = cache.get(key);

  if (!entry) {
    return null;
  }

  // Check if cache has expired
  const now = Date.now();
  if (now - entry.timestamp > entry.ttl) {
    // Remove expired entry
    cache.delete(key);
    return null;
  }

  return entry.data;
}

/**
 * Set cache entry
 */
export function setCache(key: string, data: Restaurant[], ttl: number = CACHE_TTL_MS): void {
  const entry: CacheEntry = {
    data,
    timestamp: Date.now(),
    ttl,
  };

  cache.set(key, entry);

  // Clean up old entries periodically
  cleanupExpiredEntries();
}

/**
 * Clear cache for a specific key
 */
export function clearCache(key: string): void {
  cache.delete(key);
}

/**
 * Clear all cache entries
 */
export function clearAllCache(): void {
  cache.clear();
}

/**
 * Remove expired entries from cache
 */
function cleanupExpiredEntries(): void {
  const now = Date.now();
  const keysToDelete: string[] = [];

  cache.forEach((entry, key) => {
    if (now - entry.timestamp > entry.ttl) {
      keysToDelete.push(key);
    }
  });

  keysToDelete.forEach(key => cache.delete(key));
}

/**
 * Get cache statistics (for debugging)
 */
export function getCacheStats(): {
  size: number;
  entries: Array<{ key: string; age: number; itemCount: number }>;
} {
  const now = Date.now();
  const entries: Array<{ key: string; age: number; itemCount: number }> = [];

  cache.forEach((entry, key) => {
    entries.push({
      key,
      age: Math.floor((now - entry.timestamp) / 1000), // age in seconds
      itemCount: entry.data.length,
    });
  });

  return {
    size: cache.size,
    entries,
  };
}

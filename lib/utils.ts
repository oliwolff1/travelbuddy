/**
 * Generate a unique ID
 */
export function generateId(): string {
  // Use a simple timestamp-based ID
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Format a date for display
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/**
 * Validate city name (basic validation)
 */
export function isValidCity(city: string): boolean {
  // Basic validation: not empty, reasonable length, only letters, spaces, hyphens
  if (!city || city.trim().length === 0) {
    return false;
  }

  if (city.length > 100) {
    return false;
  }

  // Allow letters, spaces, hyphens, apostrophes, and common diacritics
  const cityPattern = /^[a-zA-ZÀ-ÿ\s\-'\.]+$/;
  return cityPattern.test(city);
}

/**
 * Validate number of days
 */
export function isValidDays(days: number): boolean {
  return !isNaN(days) && days > 0 && days <= 365;
}

/**
 * Sanitize user input
 */
export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}

/**
 * Truncate text to a maximum length
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }

  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Capitalize first letter of each word
 */
export function capitalizeWords(text: string): string {
  return text
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

/**
 * Get a random item from an array
 */
export function randomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Sleep for a given number of milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Check if a string is a valid URL
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Format price range display
 */
export function formatPriceRange(price: string): string {
  const priceMap: Record<string, string> = {
    '$': 'Budget-friendly',
    '$$': 'Moderate',
    '$$$': 'Upscale',
    '$$$$': 'Fine Dining',
  };

  return priceMap[price] || price;
}

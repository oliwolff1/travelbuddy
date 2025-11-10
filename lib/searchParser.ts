import { Restaurant } from './types';
import { PLACEHOLDER_IMAGE, RESTAURANT_COUNT } from './constants';

/**
 * Parse Claude's text response into structured Restaurant objects
 */
export function parseRestaurants(responseText: string): Restaurant[] {
  const restaurants: Restaurant[] = [];

  try {
    // Split the response into sections (assuming numbered list or clear separators)
    const sections = splitIntoSections(responseText);

    for (const section of sections) {
      if (restaurants.length >= RESTAURANT_COUNT) break;

      const restaurant = parseRestaurantSection(section);
      if (restaurant) {
        restaurants.push(restaurant);
      }
    }

    // If we couldn't parse enough restaurants, return what we have
    return restaurants;
  } catch (error) {
    console.error('Error parsing restaurants:', error);
    return restaurants;
  }
}

/**
 * Split response text into individual restaurant sections
 */
function splitIntoSections(text: string): string[] {
  // Try to split by numbered list (1., 2., etc.)
  const numberedPattern = /\d+\.\s+\*?\*?([^\n]+)/g;
  const matches = text.match(numberedPattern);

  if (matches && matches.length > 0) {
    // Split by numbered sections
    const sections: string[] = [];
    const parts = text.split(/\d+\.\s+/);

    // Skip the first part (usually empty or intro text)
    for (let i = 1; i < parts.length; i++) {
      sections.push(parts[i].trim());
    }

    return sections;
  }

  // Try to split by restaurant name patterns (bold text, headers, etc.)
  const headerPattern = /(?:\*\*|##\s+)([^\*\n]+)(?:\*\*)?/g;
  const headers = Array.from(text.matchAll(headerPattern));

  if (headers.length >= 3) {
    const sections: string[] = [];
    for (let i = 0; i < headers.length - 1; i++) {
      const start = headers[i].index!;
      const end = headers[i + 1].index!;
      sections.push(text.substring(start, end).trim());
    }
    // Add last section
    const lastStart = headers[headers.length - 1].index!;
    sections.push(text.substring(lastStart).trim());
    return sections;
  }

  // Fallback: split by double newlines
  return text.split(/\n\n+/).filter(s => s.trim().length > 20);
}

/**
 * Parse an individual restaurant section into a Restaurant object
 */
function parseRestaurantSection(section: string): Restaurant | null {
  try {
    const lines = section.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    // Extract name (usually first line or after a marker)
    const name = extractName(lines);
    if (!name) return null;

    // Extract other fields
    const cuisine = extractField(section, ['cuisine', 'type', 'style']);
    const price = extractPrice(section);
    const neighborhood = extractField(section, ['neighborhood', 'area', 'location', 'district']);
    const description = extractDescription(section, name);
    const imageUrl = extractImageUrl(section);
    const website = extractWebsite(section);

    return {
      name,
      cuisine: cuisine || 'Various',
      price: price || '$$',
      neighborhood: neighborhood || 'City Center',
      description: description || `A great dining spot in the area.`,
      imageUrl: imageUrl || PLACEHOLDER_IMAGE,
      website: website || undefined,
    };
  } catch (error) {
    console.error('Error parsing restaurant section:', error);
    return null;
  }
}

/**
 * Extract restaurant name from lines
 */
function extractName(lines: string[]): string | null {
  if (lines.length === 0) return null;

  // First line is usually the name
  let firstLine = lines[0];

  // Remove markdown formatting
  firstLine = firstLine.replace(/^\*\*|\*\*$/g, '');
  firstLine = firstLine.replace(/^##\s+/, '');
  firstLine = firstLine.replace(/^\d+\.\s+/, '');

  // Remove leading asterisks or dashes
  firstLine = firstLine.replace(/^[\*\-]\s+/, '');

  // Clean up and validate
  firstLine = firstLine.trim();

  if (firstLine.length > 0 && firstLine.length < 100) {
    return firstLine;
  }

  return null;
}

/**
 * Extract a field value by keywords
 */
function extractField(text: string, keywords: string[]): string | null {
  const lowerText = text.toLowerCase();

  for (const keyword of keywords) {
    // Look for patterns like "Cuisine: Italian" or "Type: Italian"
    const pattern = new RegExp(`${keyword}[:\\s]+([^\\n\\|]+)`, 'i');
    const match = lowerText.match(pattern);

    if (match) {
      let value = text.substring(match.index! + keyword.length).split(/[\n\|]/)[0];
      value = value.replace(/^[:\s\-]+/, '').trim();

      if (value.length > 0 && value.length < 100) {
        // Capitalize first letter
        return value.charAt(0).toUpperCase() + value.slice(1);
      }
    }

    // Also try to find it after a bullet point
    const bulletPattern = new RegExp(`[\\*\\-]\\s*${keyword}[:\\s]+([^\\n]+)`, 'i');
    const bulletMatch = lowerText.match(bulletPattern);

    if (bulletMatch) {
      let value = text.substring(bulletMatch.index! + bulletMatch[0].indexOf(':') + 1).split('\n')[0];
      value = value.trim();

      if (value.length > 0 && value.length < 100) {
        return value.charAt(0).toUpperCase() + value.slice(1);
      }
    }
  }

  return null;
}

/**
 * Extract price range
 */
function extractPrice(text: string): string | null {
  // Look for $ symbols
  const pricePattern = /(\$+)/g;
  const matches = Array.from(text.matchAll(pricePattern));

  if (matches.length > 0) {
    // Return the most common price or the first one
    return matches[0][1];
  }

  // Look for text patterns
  const textPattern = /price[:\s]+(budget|cheap|moderate|expensive|fine dining|upscale)/i;
  const textMatch = text.match(textPattern);

  if (textMatch) {
    const priceText = textMatch[1].toLowerCase();
    if (priceText.includes('budget') || priceText.includes('cheap')) return '$';
    if (priceText.includes('moderate')) return '$$';
    if (priceText.includes('expensive') || priceText.includes('upscale')) return '$$$';
    if (priceText.includes('fine')) return '$$$$';
  }

  return null;
}

/**
 * Extract description
 */
function extractDescription(text: string, name: string): string | null {
  // Look for description field
  const descPattern = /description[:\s]+([^\n]+)/i;
  const match = text.match(descPattern);

  if (match) {
    return match[1].trim();
  }

  // Try to find a sentence that describes the restaurant
  const sentences = text.split(/[.!?]+/);

  for (const sentence of sentences) {
    const trimmed = sentence.trim();

    // Skip if it's too short or contains the name extraction pattern
    if (trimmed.length > 20 && trimmed.length < 200 && !trimmed.includes('Cuisine:')) {
      // Make sure it's not just field labels
      if (!/^(name|cuisine|price|neighborhood|location|area):/i.test(trimmed)) {
        return trimmed + '.';
      }
    }
  }

  return null;
}

/**
 * Extract image URL - use Unsplash for reliable restaurant images
 */
function extractImageUrl(text: string): string | null {
  // Always use Unsplash for reliable, high-quality restaurant images
  // Using hash of text for consistency (same restaurant = same image)
  const seed = Math.abs(hashCode(text)) % 1000;
  return `https://source.unsplash.com/800x600/?restaurant,food&sig=${seed}`;
}

/**
 * Simple hash function for consistent image selection
 */
function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < Math.min(str.length, 100); i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash;
}

/**
 * Extract website URL
 */
function extractWebsite(text: string): string | null {
  // Look for website field with keywords
  const websitePattern = /(?:website|url|site|web)[:\s]+(https?:\/\/[^\s\n)]+)/i;
  const match = text.match(websitePattern);

  if (match && match[1]) {
    return match[1].trim();
  }

  // Look for any http/https URL that's not an image
  const urlPattern = /https?:\/\/[^\s)]+/gi;
  const urls = text.match(urlPattern);

  if (urls && urls.length > 0) {
    // Filter out image URLs
    const nonImageUrls = urls.filter(url =>
      !url.match(/\.(jpg|jpeg|png|webp|gif)$/i)
    );

    if (nonImageUrls.length > 0) {
      return nonImageUrls[0].trim();
    }
  }

  return null;
}

/**
 * Validate that we have a minimum number of valid restaurants
 */
export function validateRestaurants(restaurants: Restaurant[]): boolean {
  return restaurants.length >= 3; // At least 3 valid restaurants
}

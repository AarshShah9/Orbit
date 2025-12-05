import { Filter } from "bad-words";

const filter = new Filter();

/**
 * Check if a text contains profanity
 * @param text - The text to check
 * @returns true if the text contains profanity, false otherwise
 */
export function isProfane(text: string): boolean {
  if (!text || text.trim() === "") {
    return false;
  }
  return filter.isProfane(text);
}

/**
 * Check if a URL contains profane words
 * Extracts readable parts from the URL and checks them
 * @param url - The URL to check
 * @returns true if the URL contains profanity, false otherwise
 */
export function isUrlProfane(url: string): boolean {
  if (!url || url.trim() === "") {
    return false;
  }
  
  try {
    const urlObj = new URL(url);
    // Check hostname (e.g., profane-word.com)
    const hostname = urlObj.hostname.replace(/[.-]/g, " ");
    // Check pathname (e.g., /bad-word/path)
    const pathname = urlObj.pathname.replace(/[/-]/g, " ");
    // Check query string
    const search = urlObj.search.replace(/[?&=]/g, " ");
    
    const combinedText = `${hostname} ${pathname} ${search}`;
    return filter.isProfane(combinedText);
  } catch {
    // If URL parsing fails, check the raw string
    const sanitizedUrl = url.replace(/[/\-.?&=:]/g, " ");
    return filter.isProfane(sanitizedUrl);
  }
}

/**
 * Check multiple text fields for profanity
 * @param texts - Array of texts to check
 * @returns true if any text contains profanity, false otherwise
 */
export function containsProfanity(...texts: (string | null | undefined)[]): boolean {
  return texts.some((text) => text && isProfane(text));
}


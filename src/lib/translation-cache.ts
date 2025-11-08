// Simple in-memory cache for translations
const translationCache = new Map<string, {
  value: string;
  timestamp: number;
}>();

// Cache translations for 24 hours by default
const DEFAULT_CACHE_DURATION = 24 * 60 * 60 * 1000;

export function getCachedTranslation(text: string, target: string): string | null {
  const key = `${target}:${text}`;
  const cached = translationCache.get(key);
  
  if (!cached) return null;
  
  // Check if cache entry is expired
  if (Date.now() - cached.timestamp > DEFAULT_CACHE_DURATION) {
    translationCache.delete(key);
    return null;
  }
  
  return cached.value;
}

export function setCachedTranslation(text: string, target: string, translated: string) {
  const key = `${target}:${text}`;
  translationCache.set(key, {
    value: translated,
    timestamp: Date.now()
  });
}

// Clean up expired entries periodically (every hour)
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of translationCache.entries()) {
    if (now - entry.timestamp > DEFAULT_CACHE_DURATION) {
      translationCache.delete(key);
    }
  }
}, 60 * 60 * 1000);
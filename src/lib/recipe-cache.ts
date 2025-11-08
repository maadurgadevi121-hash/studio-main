// Enhanced in-memory cache for generated recipes with TTL and locale support
type CacheEntry<T> = {
  expiresAt: number;
  value: T;
  locale?: string;
};

const cache = new Map<string, CacheEntry<any>>();
const DEFAULT_TTL = 1000 * 60 * 60 * 24; // 24 hours for recipes

/**
 * Get a value from the cache. Returns undefined if missing or expired.
 */
export function getFromCache<T>(key: string, locale?: string): T | undefined {
  const cacheKey = locale ? `${locale}:${key}` : key;
  const entry = cache.get(cacheKey);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    cache.delete(cacheKey);
    return undefined;
  }
  return entry.value as T;
}

/**
 * Set a value in the cache with TTL in milliseconds.
 */
export function setInCache<T>(key: string, value: T, ttlMs = DEFAULT_TTL, locale?: string) {
  const cacheKey = locale ? `${locale}:${key}` : key;
  const expiresAt = Date.now() + ttlMs;
  cache.set(cacheKey, { expiresAt, value, locale });
}

/**
 * Clear the entire cache (useful for testing/dev).
 */
export function clearCache() {
  cache.clear();
}

export function cacheSize() {
  return cache.size;
}

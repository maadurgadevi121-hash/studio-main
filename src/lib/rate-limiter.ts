// Simple rate limiter to prevent API quota exhaustion
const quotaWindow = new Map<string, { count: number; resetTime: number }>();

export function checkQuota(key: string, limit: number = 10, windowMs: number = 60000): boolean {
  const now = Date.now();
  const state = quotaWindow.get(key) || { count: 0, resetTime: now + windowMs };

  // Reset if window expired
  if (now > state.resetTime) {
    state.count = 0;
    state.resetTime = now + windowMs;
  }

  // Check if quota exceeded
  if (state.count >= limit) {
    return false;
  }

  // Update counter
  state.count++;
  quotaWindow.set(key, state);
  return true;
}

export function getQuotaReset(key: string): number {
  const state = quotaWindow.get(key);
  if (!state) return 0;
  return Math.max(0, state.resetTime - Date.now());
}
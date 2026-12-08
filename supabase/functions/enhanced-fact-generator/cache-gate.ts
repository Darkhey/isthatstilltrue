// Only complete, well-scored sets are stored and served to later visitors.
export const CACHE_MIN_QUALITY = 0.7;
export const CACHE_FACT_COUNT = 8;
export function shouldCacheFacts(count: number, avgQuality: number): boolean {
  return count === CACHE_FACT_COUNT && avgQuality >= CACHE_MIN_QUALITY;
}

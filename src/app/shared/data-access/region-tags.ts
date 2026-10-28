/** Optional backward-compatible catalog metadata. Ignore malformed tags. */
export function readRegionIds(value: unknown): string[] | undefined {
  return Array.isArray(value) && value.length <= 95 && value.every(id => typeof id === 'string' && /^\d{5}$/.test(id))
    ? [...new Set(value as string[])] : undefined;
}

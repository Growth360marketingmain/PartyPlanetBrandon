type CacheEntry = {
  products: any[];
  total: number;
  at: number;
};

/** Lightweight LRU cache for search results. */
export class SearchCache {
  private map = new Map<string, CacheEntry>();
  private max: number;
  private ttlMs: number;

  constructor(max = 20, ttlMs = 60_000) {
    this.max = max;
    this.ttlMs = ttlMs;
  }

  get(key: string): CacheEntry | undefined {
    const entry = this.map.get(key);
    if (!entry) return undefined;
    if (Date.now() - entry.at > this.ttlMs) {
      this.map.delete(key);
      return undefined;
    }
    // Touch: move to end (most recently used)
    this.map.delete(key);
    this.map.set(key, entry);
    return entry;
  }

  set(key: string, products: any[], total: number): void {
    if (this.map.size >= this.max && !this.map.has(key)) {
      const first = this.map.keys().next().value;
      if (first !== undefined) this.map.delete(first);
    }
    this.map.set(key, { products, total, at: Date.now() });
  }

  clear(): void {
    this.map.clear();
  }
}

export const searchCache = new SearchCache(20, 60_000);

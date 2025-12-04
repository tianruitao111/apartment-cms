import NodeCache from 'node-cache';

// Mock NodeCache implementation
class MockNodeCache {
  private cache: Map<string, { value: any; expiry: number }>;
  private stdTTL: number;
  private checkperiod: number;
  private interval: NodeJS.Timeout | null;

  constructor(options: { stdTTL?: number; checkperiod?: number; useClones?: boolean }) {
    this.cache = new Map();
    this.stdTTL = options.stdTTL || 0;
    this.checkperiod = options.checkperiod || 600;
    this.interval = null;

    // Start check period if enabled
    if (this.checkperiod > 0) {
      this.interval = setInterval(() => this.checkExpired(), this.checkperiod * 1000);
    }
  }

  private checkExpired() {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (item.expiry > 0 && item.expiry < now) {
        this.cache.delete(key);
      }
    }
  }

  set(key: string, value: any, ttl?: number): boolean {
    const expiry = ttl !== undefined ? Date.now() + (ttl * 1000) : (this.stdTTL > 0 ? Date.now() + (this.stdTTL * 1000) : 0);
    this.cache.set(key, { value, expiry });
    return true;
  }

  get<T>(key: string): T | undefined {
    const item = this.cache.get(key);
    if (!item) return undefined;

    // Check if expired
    if (item.expiry > 0 && item.expiry < Date.now()) {
      this.cache.delete(key);
      return undefined;
    }

    return item.value as T;
  }

  del(key: string): number {
    const hasKey = this.cache.has(key);
    if (hasKey) {
      this.cache.delete(key);
      return 1;
    }
    return 0;
  }

  flushAll(): void {
    this.cache.clear();
  }

  getStats(): any {
    return {
      keys: this.cache.size,
      hits: 0,
      misses: 0,
      ksize: 0,
      vsize: 0
    };
  }
}

const NodeCache = MockNodeCache;

// Create a cache instance with default TTL of 10 minutes
const cache = new NodeCache({ 
  stdTTL: 600, // 10 minutes
  checkperiod: 120 // Check for expired keys every 2 minutes
});

export class CacheManager {
  private static instance: CacheManager;
  private cache: NodeCache;

  private constructor() {
    this.cache = new NodeCache({ 
      stdTTL: 600,
      checkperiod: 120,
      useClones: false
    });
  }

  public static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }

  // Set cache with key and value
  set(key: string, value: any, ttl?: number): boolean {
    return this.cache.set(key, value, ttl || 600);
  }

  // Get cache value by key
  get<T>(key: string): T | undefined {
    return this.cache.get<T>(key);
  }

  // Delete cache by key
  del(key: string): number {
    return this.cache.del(key);
  }

  // Clear all cache
  clear(): void {
    this.cache.flushAll();
  }

  // Get cache stats
  getStats(): any {
    return this.cache.getStats();
  }

  // Generate cache key for API endpoints
  static generateApiKey(endpoint: string, params?: Record<string, any>): string {
    const paramString = params ? `_${JSON.stringify(params)}` : '';
    return `api_${endpoint}${paramString}`;
  }
}

// Cache keys
const CACHE_KEYS = {
  PROPERTIES_LIST: 'properties_list',
  DASHBOARD_STATS: 'dashboard_stats',
  CONTRACTS_LIST: 'contracts_list',
  FINANCIAL_STATS: 'financial_stats'
};

export { cache, CACHE_KEYS };
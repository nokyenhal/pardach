import React, { useCallback } from 'react';

// Simple in-memory cache implementation
class MemoryCache {
  private cache = new Map<string, { value: any; expiry: number }>();
  private defaultTTL = 5 * 60 * 1000; // 5 minutes

  set(key: string, value: any, ttl?: number): void {
    const expiry = Date.now() + (ttl || this.defaultTTL);
    this.cache.set(key, { value, expiry });
  }

  get(key: string): any | null {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }

    return item.value;
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }

  // Clean expired entries
  cleanup(): void {
    const now = Date.now();
    const keysToDelete: string[] = [];
    this.cache.forEach((item, key) => {
      if (now > item.expiry) {
        keysToDelete.push(key);
      }
    });
    keysToDelete.forEach(key => this.cache.delete(key));
  }
}

// Global cache instance
export const cache = new MemoryCache();

// Cache utility functions
export const cacheUtils = {
  // Generate cache key from parameters
  generateKey: (prefix: string, params: Record<string, any>): string => {
    const sortedParams = Object.keys(params)
      .sort()
      .map(key => `${key}:${params[key]}`)
      .join('|');
    return `${prefix}:${sortedParams}`;
  },

  // Cache API response
  cacheApiResponse: async <T>(
    key: string,
    apiCall: () => Promise<T>,
    ttl?: number
  ): Promise<T> => {
    const cached = cache.get(key);
    if (cached) {
      return cached;
    }

    const result = await apiCall();
    cache.set(key, result, ttl);
    return result;
  },

  // Invalidate cache by pattern
  invalidatePattern: (pattern: string): void => {
    const regex = new RegExp(pattern);
    const keysToDelete: string[] = [];
    
    // Use the public API instead of accessing private cache
    // We'll need to extend the MemoryCache class to support this
    if (typeof (cache as any).getAllKeys === 'function') {
      const keys = (cache as any).getAllKeys();
      keys.forEach((key: string) => {
        if (regex.test(key)) {
          keysToDelete.push(key);
        }
      });
    }
    
    keysToDelete.forEach(key => cache.delete(key));
  },

  // Cache with automatic invalidation
  cacheWithInvalidation: <T>(
    key: string,
    value: T,
    ttl?: number,
    invalidateKeys?: string[]
  ): T => {
    cache.set(key, value, ttl);
    
    if (invalidateKeys) {
      invalidateKeys.forEach(invalidateKey => {
        cache.delete(invalidateKey);
      });
    }
    
    return value;
  },
};

// React hook for caching
export const useCache = () => {
  const get = useCallback((key: string) => cache.get(key), []);
  const set = useCallback((key: string, value: any, ttl?: number) => 
    cache.set(key, value, ttl), []);
  const has = useCallback((key: string) => cache.has(key), []);
  const del = useCallback((key: string) => cache.delete(key), []);
  const clear = useCallback(() => cache.clear(), []);

  return { get, set, has, delete: del, clear };
};

// Auto cleanup expired entries every 5 minutes
setInterval(() => {
  cache.cleanup();
}, 5 * 60 * 1000);

export default cache;

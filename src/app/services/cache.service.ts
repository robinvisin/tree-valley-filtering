import { Injectable } from '@angular/core';
import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface AppDBSchema extends DBSchema {
  cache: {
    key: string;
    value: {
      data: any;
      timestamp: number;
      version: string;
      etag?: string;
    };
  };
}

@Injectable({
  providedIn: 'root'
})
export class CacheService {
  private dbPromise: Promise<IDBPDatabase<AppDBSchema>> | null = null;
  private readonly DB_NAME = 'tree-valley-cache';
  private readonly STORE_NAME = 'cache';
  private readonly VERSION = 1;
  private readonly DEFAULT_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  private readonly REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes in milliseconds
  private readonly META_CHECK_INTERVAL = 60 * 1000; // 1 minute in milliseconds
  private readonly CACHE_VERSION = '1.1.0'; // Bumped to invalidate old entries stored as objects (pre ETag-array fix)
  private pendingOperations = 0;
  private dbClosing = false;
  private lastMetaCheck = 0;
  private serverCacheVersion: string | null = null;

  constructor() {}

  private async getDB(): Promise<IDBPDatabase<AppDBSchema>> {
    if (!this.dbPromise || this.dbClosing) {
      this.dbClosing = false;
      this.dbPromise = this.initDB();
    }
    return this.dbPromise;
  }

  private async initDB(): Promise<IDBPDatabase<AppDBSchema>> {
    return openDB<AppDBSchema>(this.DB_NAME, this.VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('cache')) {
          db.createObjectStore('cache');
        }
      }
    });
  }

  private async performOperation<T>(operation: (db: IDBPDatabase<AppDBSchema>) => Promise<T>): Promise<T> {
    try {
      this.pendingOperations++;
      const db = await this.getDB();
      return await operation(db);
    } finally {
      this.pendingOperations--;
      
      // If no more operations and DB is still open, close it after a small delay
      if (this.pendingOperations === 0 && this.dbPromise) {
        this.dbClosing = true;
        setTimeout(async () => {
          if (this.dbClosing && this.pendingOperations === 0 && this.dbPromise) {
            try {
              const db = await this.dbPromise;
              db.close();
              this.dbPromise = null;
            } catch (e) {
              console.error('Error closing DB:', e);
            }
          }
        }, 500);
      }
    }
  }

  async get<T>(key: string, options: { forceRefresh?: boolean, backgroundRefresh?: boolean } = {}): Promise<T | null> {
    return this.performOperation(async (db) => {
      const cachedItem = await db.get(this.STORE_NAME, key);
      const now = Date.now();
      
      // Case 1: No cached data or forced refresh
      if (!cachedItem || options.forceRefresh) {
        return null;
      }
      
      // Case 2: Version mismatch - cache structure has changed
      if (cachedItem.version !== this.CACHE_VERSION) {
        await db.delete(this.STORE_NAME, key);
        return null;
      }
      
      // Case 3: Expired cache
      if (now - cachedItem.timestamp > this.DEFAULT_EXPIRY) {
        await db.delete(this.STORE_NAME, key);
        return null;
      }
      
      // Case 4: Cache is valid but needs background refresh
      if (options.backgroundRefresh !== false && now - cachedItem.timestamp > this.REFRESH_INTERVAL) {
        // We don't await here - this is a background operation
        this.triggerBackgroundRefresh(key);
      }
      
      return cachedItem.data as T;
    });
  }
  
  private backgroundRefreshCallbacks = new Map<string, () => Promise<any>>();
  
  registerBackgroundRefresh(key: string, refreshCallback: () => Promise<any>): void {
    this.backgroundRefreshCallbacks.set(key, refreshCallback);
  }
  
  private async triggerBackgroundRefresh(key: string): Promise<void> {
    const refreshCallback = this.backgroundRefreshCallbacks.get(key);
    if (refreshCallback) {
      try {
        // Execute the refresh callback to get fresh data
        await refreshCallback();
      } catch (error) {
        console.error(`Background refresh failed for key ${key}:`, error);
      }
    }
  }

  async set(key: string, data: any, options: { etag?: string } = {}): Promise<void> {
    return this.performOperation(async (db) => {
      const cachedItem = await db.get(this.STORE_NAME, key);
      
      // If we have an etag and it matches the existing one, data hasn't changed
      if (options.etag && cachedItem && cachedItem.etag === options.etag) {
        // Just update the timestamp to show we checked it
        await db.put(this.STORE_NAME, {
          ...cachedItem,
          timestamp: Date.now()
        }, key);
        return;
      }
      
      // Store new or updated data
      await db.put(this.STORE_NAME, {
        data,
        timestamp: Date.now(),
        version: this.CACHE_VERSION,
        etag: options.etag
      }, key);
    });
  }

  async remove(key: string): Promise<void> {
    return this.performOperation(async (db) => {
      await db.delete(this.STORE_NAME, key);
    });
  }

  async clear(): Promise<void> {
    return this.performOperation(async (db) => {
      await db.clear(this.STORE_NAME);
    });
  }
  
  async clearStaleEntries(): Promise<void> {
    return this.performOperation(async (db) => {
      const now = Date.now();
      const tx = db.transaction(this.STORE_NAME, 'readwrite');
      const store = tx.objectStore(this.STORE_NAME);

      // Get all keys
      const keys = await store.getAllKeys();

      for (const key of keys) {
        const item = await store.get(key);

        // Delete if item is expired, has old version, or is null
        if (!item ||
            item.version !== this.CACHE_VERSION ||
            now - item.timestamp > this.DEFAULT_EXPIRY) {
          await store.delete(key);
        }
      }

      await tx.done;
    });
  }

  /**
   * Check server cache metadata for version changes
   * Returns true if cache should be invalidated
   */
  async checkServerCacheVersion(metaUrl: string): Promise<boolean> {
    const now = Date.now();

    // Only check every META_CHECK_INTERVAL
    if (now - this.lastMetaCheck < this.META_CHECK_INTERVAL) {
      return false;
    }

    this.lastMetaCheck = now;

    try {
      const response = await fetch(metaUrl, {
        cache: 'no-cache',
        headers: { 'Cache-Control': 'no-cache' }
      });

      if (!response.ok) {
        return false;
      }

      const meta = await response.json();

      if (!meta.version) {
        return false;
      }

      // If we have a stored version and it's different, cache is stale
      if (this.serverCacheVersion && this.serverCacheVersion !== meta.version) {
        console.log(`Server cache version changed: ${this.serverCacheVersion} -> ${meta.version}`);
        this.serverCacheVersion = meta.version;
        return true;
      }

      // Store the current version
      this.serverCacheVersion = meta.version;
      return false;
    } catch (error) {
      console.error('Failed to check server cache version:', error);
      return false;
    }
  }

  /**
   * Get the current server cache version
   */
  getServerCacheVersion(): string | null {
    return this.serverCacheVersion;
  }
}
import { Injectable } from '@angular/core';
import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface AppDBSchema extends DBSchema {
  cache: {
    key: string;
    value: {
      data: any;
      timestamp: number;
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
  private pendingOperations = 0;
  private dbClosing = false;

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

  async get<T>(key: string): Promise<T | null> {
    return this.performOperation(async (db) => {
      const cachedItem = await db.get(this.STORE_NAME, key);
      
      if (!cachedItem) {
        return null;
      }
      
      const now = Date.now();
      if (now - cachedItem.timestamp > this.DEFAULT_EXPIRY) {
        // Cache expired, remove it
        await db.delete(this.STORE_NAME, key);
        return null;
      }
      
      return cachedItem.data as T;
    });
  }

  async set(key: string, data: any): Promise<void> {
    return this.performOperation(async (db) => {
      await db.put(this.STORE_NAME, {
        data,
        timestamp: Date.now()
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
}
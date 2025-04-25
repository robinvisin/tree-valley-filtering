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
  private db: Promise<IDBPDatabase<AppDBSchema>>;
  private readonly DB_NAME = 'tree-valley-cache';
  private readonly STORE_NAME = 'cache';
  private readonly VERSION = 1;
  private readonly DEFAULT_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  constructor() {
    this.db = this.initDB();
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

  async get<T>(key: string): Promise<T | null> {
    const db = await this.db;
    const cachedItem = await db.get(this.STORE_NAME, key);
    
    if (!cachedItem) {
      return null;
    }
    
    const now = Date.now();
    if (now - cachedItem.timestamp > this.DEFAULT_EXPIRY) {
      // Cache expired, remove it
      await this.remove(key);
      return null;
    }
    
    return cachedItem.data as T;
  }

  async set(key: string, data: any): Promise<void> {
    const db = await this.db;
    await db.put(this.STORE_NAME, {
      data,
      timestamp: Date.now()
    }, key);
  }

  async remove(key: string): Promise<void> {
    const db = await this.db;
    await db.delete(this.STORE_NAME, key);
  }

  async clear(): Promise<void> {
    const db = await this.db;
    await db.clear(this.STORE_NAME);
  }
}
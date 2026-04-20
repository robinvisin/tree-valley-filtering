import { Injectable } from '@angular/core';
import { Observable, of, throwError, firstValueFrom } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { ConnectionService } from './connection.service';
import { CacheService } from './cache.service';
import { Category } from '@model/category.model';
import { Product } from '@model/product.model';

@Injectable({
  providedIn: 'root'
})
export class AppService {
  private readonly CATEGORIES_CACHE_KEY = 'categories';
  private readonly PRODUCTS_CACHE_KEY = 'products';

  // CDN URLs - tree-valley-cdn-986339315313 is the AWS-account-scoped bucket the backend writes to
  private readonly CDN_BASE_URL = 'https://tree-valley-cdn-986339315313.s3.us-east-1.amazonaws.com/e1jkv5nh46';
  private readonly CATEGORIES_URL = `${this.CDN_BASE_URL}/categories.json`;
  private readonly PRODUCTS_URL = `${this.CDN_BASE_URL}/all_plants.json`;
  private readonly CACHE_META_URL = `${this.CDN_BASE_URL}/cache_meta.json`;

  constructor(
    private connection: ConnectionService,
    private cacheService: CacheService
  ) {
    // Register background refresh callbacks
    this.cacheService.registerBackgroundRefresh(this.CATEGORIES_CACHE_KEY, () => {
      return this.fetchAndCacheCategories();
    });

    this.cacheService.registerBackgroundRefresh(this.PRODUCTS_CACHE_KEY, () => {
      return this.fetchAndCacheProducts();
    });

    // Clean up stale cache entries on startup
    this.cacheService.clearStaleEntries().catch(err => {
      console.error('Failed to clear stale cache entries:', err);
    });

    // Check for server cache version changes periodically
    this.checkForCacheUpdates();
  }

  /**
   * Check server for cache version changes and invalidate if needed
   */
  private async checkForCacheUpdates(): Promise<void> {
    try {
      const needsRefresh = await this.cacheService.checkServerCacheVersion(this.CACHE_META_URL);
      if (needsRefresh) {
        console.log('Server cache updated, invalidating local cache...');
        await this.cacheService.clear();
      }
    } catch (error) {
      console.error('Error checking for cache updates:', error);
    }
  }

  getCategories(forceRefresh: boolean = false): Observable<Category[]> {
    // Try to get from cache first, with background refresh enabled
    return new Observable<Category[]>(observer => {
      this.cacheService.get<Category[]>(this.CATEGORIES_CACHE_KEY, { 
        forceRefresh: forceRefresh,
        backgroundRefresh: true
      })
        .then(cachedData => {
          if (cachedData) {
            // Return cached data
            observer.next(this.processCategories(cachedData));
            observer.complete();
          } else {
            // Fetch from API if not in cache or refresh is forced
            this.fetchAndCacheCategories()
              .then(data => {
                observer.next(data);
                observer.complete();
              })
              .catch(err => {
                observer.error(err);
              });
          }
        })
        .catch(err => {
          // If cache access fails, fetch from API
          this.fetchAndCacheCategories()
            .then(data => {
              observer.next(data);
              observer.complete();
            })
            .catch(err => {
              observer.error(err);
            });
        });
    });
  }
  
  private async fetchAndCacheCategories(): Promise<Category[]> {
    try {
      const response = await firstValueFrom(this.connection.get(this.CATEGORIES_URL));
      const etag = this.extractETag(response);
      const data = this.processCategories(response);
      
      // Store in cache with etag if available
      await this.cacheService.set(this.CATEGORIES_CACHE_KEY, response, { etag });
      
      return data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  }

  getProducts(forceRefresh: boolean = false): Observable<Product[]> {
    // Try to get from cache first, with background refresh enabled
    return new Observable<Product[]>(observer => {
      this.cacheService.get<Product[]>(this.PRODUCTS_CACHE_KEY, { 
        forceRefresh: forceRefresh,
        backgroundRefresh: true
      })
        .then(cachedData => {
          if (cachedData) {
            // Return cached data
            observer.next(cachedData);
            observer.complete();
          } else {
            // Fetch from API if not in cache or refresh is forced
            this.fetchAndCacheProducts()
              .then(data => {
                observer.next(data);
                observer.complete();
              })
              .catch(err => {
                observer.error(err);
              });
          }
        })
        .catch(err => {
          // If cache access fails, fetch from API
          this.fetchAndCacheProducts()
            .then(data => {
              observer.next(data);
              observer.complete();
            })
            .catch(err => {
              observer.error(err);
            });
        });
    });
  }
  
  private async fetchAndCacheProducts(): Promise<Product[]> {
    try {
      const response = await firstValueFrom(this.connection.get(this.PRODUCTS_URL));
      const etag = this.extractETag(response);
      
      // Store in cache with etag if available
      await this.cacheService.set(this.PRODUCTS_CACHE_KEY, response, { etag });
      
      return response;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  }
  
  // Helper method to extract ETag from response if available
  private extractETag(response: any): string | undefined {
    // Check if the response has an ETag from our connection service
    if (response && response.__etag) {
      return response.__etag;
    }
    return undefined;
  }

  // Process categories to build a tree structure and filter out invisible categories
  private processCategories(categories: Category[]): Category[] {
    if (!categories) return [];
    
    // Filter visible categories
    const visibleCategories = categories.filter(cat => cat.is_visible);
    
    // Create a map to quickly lookup categories by id
    const categoryMap = new Map<number, Category>();
    visibleCategories.forEach(cat => {
      // Initialize empty children array if not present
      if (!cat.children) {
        cat.children = [];
      }
      // Initialize expanded state
      cat.expanded = false;
      categoryMap.set(cat.id, cat);
    });
    
    // Build the tree structure
    const rootCategories: Category[] = [];
    
    visibleCategories.forEach(category => {
      if (category.parent_id) {
        // This is a child category
        const parent = categoryMap.get(category.parent_id);
        if (parent) {
          if (!parent.children) {
            parent.children = [];
          }
          parent.children.push(category);
        } else {
          // If parent not found or not visible, add to root
          rootCategories.push(category);
        }
      } else {
        // This is a root category
        rootCategories.push(category);
      }
    });
    
    // Add "Shop All" category
    const shopAllCategory: Category = {
      id: 0,
      name: 'Shop All',
      is_visible: true,
      expanded: false,
      children: []
    };
    
    return [shopAllCategory, ...rootCategories];
  }

  public handleError(operation = 'operation', error: any) {
    console.error(`${operation} failed: ${error.message}`);
    return throwError(() => error);
  }
}
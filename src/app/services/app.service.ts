import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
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
  private readonly CATEGORIES_URL = 'https://ribon-cdn.s3.us-east-1.amazonaws.com/e1jkv5nh46/categories.json';
  private readonly PRODUCTS_URL = 'https://ribon-cdn.s3.us-east-1.amazonaws.com/e1jkv5nh46/all_plants.json';

  constructor(
    private connection: ConnectionService,
    private cacheService: CacheService
  ) { }

  getCategories(): Observable<Category[]> {
    // Try to get from cache first
    return new Observable<Category[]>(observer => {
      this.cacheService.get<Category[]>(this.CATEGORIES_CACHE_KEY)
        .then(cachedData => {
          if (cachedData) {
            // Return cached data
            observer.next(this.processCategories(cachedData));
            observer.complete();
          } else {
            // Fetch from API if not in cache
            this.connection.get(this.CATEGORIES_URL)
              .pipe(
                tap(data => {
                  // Store in cache
                  this.cacheService.set(this.CATEGORIES_CACHE_KEY, data);
                }),
                map(data => this.processCategories(data)),
                catchError(error => this.handleError('Error fetching categories', error))
              )
              .subscribe({
                next: data => {
                  observer.next(data);
                  observer.complete();
                },
                error: err => {
                  observer.error(err);
                }
              });
          }
        })
        .catch(err => {
          // If cache access fails, fetch from API
          this.connection.get(this.CATEGORIES_URL)
            .pipe(
              tap(data => {
                // Try to store in cache
                this.cacheService.set(this.CATEGORIES_CACHE_KEY, data).catch(e => {
                  console.error('Failed to set cache:', e);
                });
              }),
              map(data => this.processCategories(data)),
              catchError(error => this.handleError('Error fetching categories', error))
            )
            .subscribe({
              next: data => {
                observer.next(data);
                observer.complete();
              },
              error: err => {
                observer.error(err);
              }
            });
        });
    });
  }

  getProducts(): Observable<Product[]> {
    // Try to get from cache first
    return new Observable<Product[]>(observer => {
      this.cacheService.get<Product[]>(this.PRODUCTS_CACHE_KEY)
        .then(cachedData => {
          if (cachedData) {
            // Return cached data
            observer.next(cachedData);
            observer.complete();
          } else {
            // Fetch from API if not in cache
            this.connection.get(this.PRODUCTS_URL)
              .pipe(
                tap(data => {
                  // Store in cache
                  this.cacheService.set(this.PRODUCTS_CACHE_KEY, data);
                }),
                catchError(error => this.handleError('Error fetching products', error))
              )
              .subscribe({
                next: data => {
                  observer.next(data);
                  observer.complete();
                },
                error: err => {
                  observer.error(err);
                }
              });
          }
        })
        .catch(err => {
          // If cache access fails, fetch from API
          this.connection.get(this.PRODUCTS_URL)
            .pipe(
              tap(data => {
                // Try to store in cache
                this.cacheService.set(this.PRODUCTS_CACHE_KEY, data).catch(e => {
                  console.error('Failed to set cache:', e);
                });
              }),
              catchError(error => this.handleError('Error fetching products', error))
            )
            .subscribe({
              next: data => {
                observer.next(data);
                observer.complete();
              },
              error: err => {
                observer.error(err);
              }
            });
        });
    });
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
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AppService } from '@service/app.service';
import { Product } from '@model/product.model';
import { FilterPipe } from '@pipe/filter.pipe';
import { SideMenuComponent } from '@component/side-menu/side-menu.component';
import { FilterBarComponent } from '@component/filter-bar/filter-bar.component';
import { ProductGridComponent } from '@component/product-grid/product-grid.component';
import { PaginationComponent } from '@component/pagination/pagination.component';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatSidenavModule,
    MatProgressSpinnerModule,
    SideMenuComponent,
    FilterBarComponent,
    ProductGridComponent,
    PaginationComponent,
    FilterPipe
  ]
})
export class HomeComponent implements OnInit {
  defaultTitle = 'Broadleaf Evergreens';
  title = this.defaultTitle;
  products: Product[] = [];
  categories: any[] = [];
  isLoading = true;
  searchText = '';
  searchType = 'all'; // Default to search all fields
  selectedCategoryId: number = 0; // Default to "Shop All" (0)
  sortBy = 'Featured Items';
  currentPage = 0;
  Math = Math; // Make Math available to the template
  pendingUrlMatch: string | null = null;
  categoryMap: Map<number, any> = new Map();
  
  constructor(
    private appService: AppService,
    private route: ActivatedRoute,
    private router: Router
  ) {}
  
  ngOnInit(): void {
    // Load products from API
    this.loadProducts();
    
    // Also load categories to have them available for URL matching
    this.loadCategories();
    
    // Check for route data (for default route)
    this.route.data.subscribe(data => {
      if (data['categoryId'] !== undefined) {
        this.setSelectedCategory(data['categoryId']);
      }
    });
    
    // Subscribe to route parameter changes
    this.route.paramMap.subscribe(params => {
      // First, check for categoryId parameter (for /category/:id routes)
      const categoryId = params.get('categoryId');
      if (categoryId) {
        this.setSelectedCategory(parseInt(categoryId, 10));
        this.currentPage = 0;
        return;
      }
      
      // Get the full URL from the router
      const fullUrl = this.router.url;
      console.log('Current router URL:', fullUrl);
      
      // For the root route, use the default (Shop All)
      if (fullUrl === '/' || fullUrl === '') {
        this.selectedCategoryId = 0; // "Shop All"
        this.currentPage = 0;
        return;
      }
      
      // For nested paths, extract the URL and find the category
      // Check for URL path parameters
      const path1 = params.get('path1');
      
      // If we have a path parameter but not a categoryId, it's a URL-based lookup
      if (path1 && !categoryId) {
        console.log('Path parameter detected:', path1);
        
        // Wait for categories to load then match by URL
        if (this.categories && this.categories.length > 0) {
          this.findCategoryByUrl(fullUrl);
        } else {
          // Store the URL to be processed when categories are loaded
          console.log('Storing URL for later matching when categories load:', fullUrl);
          this.pendingUrlMatch = fullUrl;
        }
        
        this.currentPage = 0;
      }
    });
  }
  
  // Load categories to have them available for URL matching
  loadCategories(): void {
    this.appService.getCategories().subscribe({
      next: (categories) => {
        // Store categories for URL matching
        this.categories = categories;
        
        // Build category map for quick access
        this.categoryMap.clear();
        this.buildCategoryMap(categories);
        
        // Check if we have a pending URL match from route navigation
        if (this.pendingUrlMatch) {
          console.log('Processing pending URL match:', this.pendingUrlMatch);
          this.findCategoryByUrl(this.pendingUrlMatch);
          this.pendingUrlMatch = null;
          return;
        }
        
        // Get the current full URL (if not on the home page)
        const currentUrl = this.router.url;
        
        // If we're not on the home page, try to find matching category
        if (currentUrl && currentUrl !== '/' && currentUrl !== '') {
          console.log('After categories loaded, matching URL:', currentUrl);
          this.findCategoryByUrl(currentUrl);
        } else if (currentUrl === '/' || currentUrl === '') {
          // On home page - use "Shop All"
          console.log('Home page - using Shop All category');
          this.setSelectedCategory(0);
        }
      },
      error: (error) => {
        console.error('Error fetching categories:', error);
      }
    });
  }
  
  // Build a flattened map of all categories for quick lookups
  private buildCategoryMap(categories: any[]): void {
    for (const category of categories) {
      this.categoryMap.set(category.id, category);
      
      // Also process children recursively
      if (category.children && category.children.length > 0) {
        this.buildCategoryMap(category.children);
      }
    }
  }
  
  // Find a category by its URL
  findCategoryByUrl(url: string): void {
    if (!this.categories || this.categories.length === 0) {
      return; // Wait for categories to load
    }
    
    // Clean up the input URL for matching
    // Ensure consistent format: starts with '/' and ends with '/'
    let normalizedUrl = url;
    if (!normalizedUrl.startsWith('/')) {
      normalizedUrl = '/' + normalizedUrl;
    }
    if (!normalizedUrl.endsWith('/')) {
      normalizedUrl += '/';
    }
    
    // Convert to lowercase for case-insensitive matching
    normalizedUrl = normalizedUrl.toLowerCase();
    
    console.log('Looking for URL:', normalizedUrl);
    
    // Recursive function to search through category tree
    const findCategory = (categories: any[]): number | null => {
      for (const category of categories) {
        if (!category.url) continue; // Skip if no URL
        
        // Normalize category URL for comparison
        let categoryUrl = category.url;
        if (!categoryUrl.startsWith('/')) {
          categoryUrl = '/' + categoryUrl;
        }
        if (!categoryUrl.endsWith('/')) {
          categoryUrl += '/';
        }
        categoryUrl = categoryUrl.toLowerCase();
        
        console.log('Comparing with:', categoryUrl, category.id, category.name);
        
        // Try exact match first
        if (categoryUrl === normalizedUrl) {
          console.log('Found exact match:', category.name, category.id);
          return category.id;
        }
        
        // Check removing trailing slash
        if (categoryUrl.slice(0, -1) === normalizedUrl.slice(0, -1)) {
          console.log('Found match without trailing slash:', category.name, category.id);
          return category.id;
        }
        
        // Also try matching by name in URL
        // Convert category name to slug format and compare
        const nameSlug = '/' + category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '/';
        if (nameSlug === normalizedUrl) {
          console.log('Found match by name slug:', category.name, category.id);
          return category.id;
        }
        
        // Recursive search through children
        if (category.children && category.children.length > 0) {
          const foundId = findCategory(category.children);
          if (foundId !== null) {
            return foundId;
          }
        }
      }
      
      return null;
    };
    
    const categoryId = findCategory(this.categories);
    if (categoryId !== null) {
      this.setSelectedCategory(categoryId);
    } else {
      console.log('No matching category found for URL:', normalizedUrl);
      // If URL doesn't match any category, default to Shop All
      this.setSelectedCategory(0);
    }
  }
  
  loadProducts(): void {
    this.isLoading = true;
    this.appService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error fetching products:', error);
        this.isLoading = false;
      }
    });
  }
  
  onCategorySelected(categoryId: number): void {
    this.setSelectedCategory(categoryId);
    this.currentPage = 0;
    
    // The navigation is now handled by the SideMenuComponent
    // which has access to the category URLs
    // The URL update is done there, no need to duplicate it here
  }
  
  private setSelectedCategory(categoryId: number): void {
    this.selectedCategoryId = categoryId;
    
    // Update the page title based on the selected category
    if (categoryId === 0) {
      // Shop All
      this.title = this.defaultTitle;
    } else {
      const category = this.categoryMap.get(categoryId);
      if (category) {
        this.title = category.name;
      } else {
        this.title = this.defaultTitle;
      }
    }
  }
  
  onSearchChange(searchFilter: any): void {
    this.searchText = searchFilter.text;
    this.searchType = searchFilter.searchType;
    this.currentPage = 0;
  }
  
  onSortChange(sortOption: string): void {
    this.sortBy = sortOption;
    this.currentPage = 0;
  }
  
  onPageChange(page: number): void {
    this.currentPage = page;
    // Scroll to top when changing pages
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, NavigationExtras } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule } from '@angular/material/paginator';
import { AppService } from '@service/app.service';
import { Product } from '@model/product.model';
import { SideMenuComponent } from '@component/side-menu/side-menu.component';
import { FilterBarComponent } from '@component/filter-bar/filter-bar.component';
import { ProductGridComponent } from '@component/product-grid/product-grid.component';
import { ScrollToTopComponent } from '@component/scroll-to-top/scroll-to-top.component';
import { Location } from '@angular/common';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatSidenavModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,
    SideMenuComponent,
    FilterBarComponent,
    ProductGridComponent,
    ScrollToTopComponent
  ]
})
export class HomeComponent implements OnInit {
  defaultTitle = 'Shop All';
  title = this.defaultTitle;
  description = '';
  products: Product[] = [];
  categories: any[] = [];
  isLoading = true;
  searchText = '';
  initialSearchText = ''; // Initial search text from URL query parameters
  searchType = 'all'; // Default to search all fields
  selectedCategoryId: number = 0; // Default to "Shop All" (0)
  sortBy = 'Alphabetical: A-Z';
  pageIndex = 0;
  pageSize = 30; // Default page size
  pendingUrlMatch: string | null = null;
  categoryMap: Map<number, any> = new Map();

  get totalProducts(): number {
    return this.getFilteredProducts().length;
  }

  get totalPages(): number {
    return Math.ceil(this.totalProducts / this.pageSize);
  }

  private getFilteredProducts(): Product[] {
    return this.products.filter(product => {
      let matchesSearch = true;
      
      if (this.searchText) {
        const searchTermLower = this.searchText.toLowerCase();
        
        switch(this.searchType) {
          case 'name':
            matchesSearch = product.name.toLowerCase().includes(searchTermLower);
            break;
            
          case 'latin':
            matchesSearch = product.fields && 
                           product.fields['Latin Name'] && 
                           product.fields['Latin Name'].toLowerCase().includes(searchTermLower);
            break;
            
          case 'all':
          default:
            matchesSearch = product.name.toLowerCase().includes(searchTermLower) || 
                           (product.fields && Object.values(product.fields).some(val => 
                             val.toLowerCase().includes(searchTermLower)
                           ));
            break;
        }
      }
        
      const matchesCategory = !this.selectedCategoryId || this.selectedCategoryId === 0 || product.categories.includes(this.selectedCategoryId);
      
      return matchesSearch && matchesCategory;
    });
  }
  
  constructor(
    private appService: AppService,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location
  ) {}
  
  ngOnInit(): void {
    // Load user preferences from session storage
    this.loadUserPreferences();
    
    // Load products from API
    this.loadProducts();
    
    // Also load categories to have them available for URL matching
    this.loadCategories();
    
    // Check for route data (for default route or search route)
    this.route.data.subscribe(data => {
      if (data['categoryId'] !== undefined) {
        this.setSelectedCategory(data['categoryId']);
      }
      
      // Handle search.php route
      if (data['isSearchRoute']) {
        // Set category to Shop All for search route
        this.setSelectedCategory(0);
        
        // Check for query parameters (legacy search_query)
        this.route.queryParamMap.subscribe(queryParams => {
          const searchQuery = queryParams.get('search_query');
          if (searchQuery) {
            console.log('Search query parameter detected:', searchQuery);
            this.initialSearchText = searchQuery;
            // Set the title to "Search" when there's a search query
            this.title = "Search";
            // We don't need to set searchText here as it will be set by the filter-bar component
            // when it receives initialSearchText and emits the search event
          }
        });
      }
    });
    
    // Subscribe to query params for any route and read state from URL
    this.route.queryParamMap.subscribe(queryParams => {
      // Handle search query (from either search_query or q parameter)
      const searchQuery = queryParams.get('search_query') || queryParams.get('q');
      if (searchQuery) {
        console.log('Search query parameter detected:', searchQuery);
        this.initialSearchText = searchQuery;
        this.searchText = searchQuery;
        // Set the title to "Search" when there's a search query
        this.title = "Search";
      }
      
      // Handle search type parameter
      const searchType = queryParams.get('type');
      if (searchType && ['all', 'name', 'latin'].includes(searchType)) {
        this.searchType = searchType;
      }
      
      // Handle sort parameter
      const sortBy = queryParams.get('sort');
      if (sortBy) {
        const validSortOptions = [
          'Alphabetical: A-Z',
          'Alphabetical: Z-A',
          'Featured Items'
        ];
        
        if (validSortOptions.includes(sortBy)) {
          this.sortBy = sortBy;
        }
      }
      
      // Handle page parameter (page index)
      const page = queryParams.get('page');
      if (page && !isNaN(Number(page)) && Number(page) > 0) {
        // URL uses 1-based page numbers, but we need 0-based internally
        this.pageIndex = Number(page) - 1;
      }
      
      // Handle page size parameter
      const pageSize = queryParams.get('size');
      if (pageSize && !isNaN(Number(pageSize))) {
        const validPageSizes = [30, 60, 90];
        const size = Number(pageSize);
        if (validPageSizes.includes(size)) {
          this.pageSize = size;
        }
      }
    });
    
    // Subscribe to route parameter changes for category detection
    this.route.paramMap.subscribe(params => {
      // Get the full URL from the router
      const fullUrl = this.router.url;
      console.log('Current router URL:', fullUrl);
      
      // Skip URL processing if it's a search.php route (already handled above)
      if (fullUrl.includes('search.php')) {
        return;
      }
      
      // For the root route, use the default (Shop All)
      if ((fullUrl === '/' || fullUrl === '') || fullUrl.startsWith('/?')) {
        this.selectedCategoryId = 0; // "Shop All"
        return;
      }
      
      // For nested paths, check for URL path parameters
      const path1 = params.get('path1');
      
      // If we have a path parameter, it's a URL-based lookup
      if (path1) {
        console.log('Path parameter detected:', path1);
        
        // Wait for categories to load then match by URL
        if (this.categories && this.categories.length > 0) {
          this.findCategoryByUrl(fullUrl);
        } else {
          // Store the URL to be processed when categories are loaded
          console.log('Storing URL for later matching when categories load:', fullUrl);
          this.pendingUrlMatch = fullUrl;
        }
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
  
  // Helper function to normalize URLs for consistent comparison
  private normalizeUrl(url: string): string {
    if (!url) return '/';
    
    // Remove leading and trailing slashes, then add them back consistently
    let normalized = url.replace(/^\/+|\/+$/g, '');
    
    // Add single leading and trailing slash
    normalized = '/' + normalized + '/';
    
    // Convert to lowercase for case-insensitive matching
    return normalized.toLowerCase();
  }

  // Find a category by its URL
  findCategoryByUrl(url: string): void {
    if (!this.categories || this.categories.length === 0) {
      return; // Wait for categories to load
    }
    
    const normalizedUrl = this.normalizeUrl(url);
    console.log('Looking for URL:', normalizedUrl);
    
    // Recursive function to search through category tree
    const findCategory = (categories: any[]): number | null => {
      for (const category of categories) {
        if (!category.url) continue; // Skip if no URL
        
        const categoryUrl = this.normalizeUrl(category.url);
        console.log('Comparing with:', categoryUrl, category.id, category.name);
        
        // Try exact match
        if (categoryUrl === normalizedUrl) {
          console.log('Found exact match:', category.name, category.id);
          return category.id;
        }
        
        // Also try matching by name slug
        const nameSlug = this.normalizeUrl(category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''));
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
    this.pageIndex = 0;
    
    // Reset search and sorting when changing categories
    this.searchText = '';
    this.searchType = 'all';
    this.sortBy = 'Alphabetical: A-Z';
    
    // The base URL navigation is handled by the SideMenuComponent
    // which has access to the category URLs, but we need to clear any query params
    // This happens implicitly when the navigation occurs
  }
  
  private setSelectedCategory(categoryId: number): void {
    this.selectedCategoryId = categoryId;
    
    // Check if we're in search mode (URL has search_query)
    const hasSearchQuery = this.route.snapshot.queryParamMap.has('search_query');
    
    // Only update the title if we're not in search mode, or if we're changing categories while in search mode
    if (!hasSearchQuery) {
      // Update the page title based on the selected category
      if (categoryId === 0) {
        // Shop All
        this.title = "Shop All";
        this.description = '';
      } else {
        const category = this.categoryMap.get(categoryId);
        if (category) {
          this.title = category.name;
          // Set the description if it exists in the category data
          this.description = category.description || '';
        } else {
          this.title = "Shop All";
          this.description = '';
        }
      }
    } else if (categoryId !== 0) {
      // If we have a search query but also selected a specific category,
      // update the title to the category name
      const category = this.categoryMap.get(categoryId);
      if (category) {
        this.title = category.name;
        // Set the description if it exists in the category data
        this.description = category.description || '';
      }
    }
  }
  
  onSearchChange(searchFilter: any): void {
    this.searchText = searchFilter.text;
    this.searchType = searchFilter.searchType;
    this.pageIndex = 0;
    
    // Update title when search is performed
    if (searchFilter.text && searchFilter.text.trim() !== '') {
      this.title = 'Search';
      this.description = '';
    } else if (this.selectedCategoryId === 0) {
      this.title = this.defaultTitle;
      this.description = '';
    } else {
      const category = this.categoryMap.get(this.selectedCategoryId);
      if (category) {
        this.title = category.name;
        this.description = category.description || '';
      } else {
        this.title = this.defaultTitle;
        this.description = '';
      }
    }
    
    // Update URL with new state
    this.updateUrlWithState();
  }
  
  onSortChange(sortOption: string): void {
    this.sortBy = sortOption;
    this.pageIndex = 0;
    
    // Save sort preference to session storage
    this.saveUserPreferences();
    
    // Update URL with new state
    this.updateUrlWithState();
  }
  
  onPageChange(event: any): void {
    const previousPageIndex = this.pageIndex;
    const previousPageSize = this.pageSize;
    
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    
    // Save page size preference to session storage
    this.saveUserPreferences();
    
    // Update URL with new state
    this.updateUrlWithState();
    
    // Scroll to top only when page index changes, not when page size changes
    if (previousPageIndex !== this.pageIndex) {
      // Use setTimeout to ensure DOM updates are complete before scrolling
      setTimeout(() => {
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      }, 0);
    }
  }
  
  /**
   * Updates the URL with the current state without reloading the page
   */
  private updateUrlWithState(): void {
    // Build query parameters
    const queryParams: any = {};
    
    // Only add page param if not the first page
    if (this.pageIndex > 0) {
      // Use 1-based indexing for URLs
      queryParams.page = this.pageIndex + 1;
    }
    
    // Only add page size if not the default
    if (this.pageSize !== 30) {
      queryParams.size = this.pageSize;
    }
    
    // Add search parameters if there is a search query
    if (this.searchText && this.searchText.trim() !== '') {
      queryParams.q = this.searchText;
      
      // Only add search type if not the default
      if (this.searchType !== 'all') {
        queryParams.type = this.searchType;
      }
    }
    
    // Add sort parameter if not the default
    if (this.sortBy !== 'Alphabetical: A-Z') {
      queryParams.sort = this.sortBy;
    }
    
    // Update URL without reloading page
    const navigationExtras: NavigationExtras = {
      queryParams: queryParams,
      replaceUrl: false // Use true to replace current URL in history instead of adding a new entry
    };
    
    // Use location.go() to update the URL without triggering navigation
    // First, get the base URL without query params
    let baseUrl = this.router.url;
    const queryIndex = baseUrl.indexOf('?');
    if (queryIndex > -1) {
      baseUrl = baseUrl.substring(0, queryIndex);
    }
    
    // Build query string
    let queryString = '';
    const queryArray = [];
    for (const key in queryParams) {
      if (queryParams[key] !== undefined && queryParams[key] !== null) {
        queryArray.push(`${key}=${encodeURIComponent(queryParams[key])}`);
      }
    }
    
    if (queryArray.length > 0) {
      queryString = '?' + queryArray.join('&');
    }
    
    // Update URL without navigation
    this.location.go(baseUrl + queryString);
  }
  
  /**
   * Load user preferences from session storage
   */
  private loadUserPreferences(): void {
    try {
      const savedPageSize = sessionStorage.getItem('pageSize');
      const savedSortBy = sessionStorage.getItem('sortBy');
      
      if (savedPageSize) {
        const pageSize = Number(savedPageSize);
        const validPageSizes = [30, 60, 90];
        if (validPageSizes.includes(pageSize)) {
          this.pageSize = pageSize;
        }
      }
      
      if (savedSortBy) {
        const validSortOptions = [
          'Alphabetical: A-Z',
          'Alphabetical: Z-A',
          'Featured Items'
        ];
        
        if (validSortOptions.includes(savedSortBy)) {
          this.sortBy = savedSortBy;
        }
      }
    } catch (error) {
      console.warn('Error loading user preferences from session storage:', error);
    }
  }
  
  /**
   * Save user preferences to session storage
   */
  private saveUserPreferences(): void {
    try {
      sessionStorage.setItem('pageSize', this.pageSize.toString());
      sessionStorage.setItem('sortBy', this.sortBy);
    } catch (error) {
      console.warn('Error saving user preferences to session storage:', error);
    }
  }
}

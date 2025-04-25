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
  title = 'Broadleaf Evergreens';
  products: Product[] = [];
  categories: any[] = [];
  isLoading = true;
  searchText = '';
  selectedCategoryId: number = 0; // Default to "Shop All" (0)
  sortBy = 'Featured Items';
  currentPage = 0;
  Math = Math; // Make Math available to the template
  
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
        this.selectedCategoryId = data['categoryId'];
      }
    });
    
    // Subscribe to route parameter changes
    this.route.paramMap.subscribe(params => {
      // First, check for categoryId parameter (for /category/:id routes)
      const categoryId = params.get('categoryId');
      if (categoryId) {
        this.selectedCategoryId = parseInt(categoryId, 10);
        this.currentPage = 0;
        return;
      }
      
      // Next, check for URL path parameters
      const path1 = params.get('path1');
      const path2 = params.get('path2');
      const path3 = params.get('path3');
      const path4 = params.get('path4');
      
      if (path1) {
        // Build the full URL path
        let fullPath = '/' + path1;
        if (path2) fullPath += '/' + path2;
        if (path3) fullPath += '/' + path3;
        if (path4) fullPath += '/' + path4;
        
        // Clean up any trailing slashes
        if (fullPath.endsWith('/')) {
          fullPath = fullPath.slice(0, -1);
        }
        
        // Add trailing slash to match the URL format in the data
        fullPath += '/';
        
        // Find category by URL path
        this.findCategoryByUrl(fullPath);
        this.currentPage = 0;
        return;
      }
      
      // For the root route, use the default (Shop All)
      if (this.route.snapshot.url.length === 0) {
        this.selectedCategoryId = 0; // "Shop All"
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
        
        // If we're on a URL route, find the matching category
        const path1 = this.route.snapshot.paramMap.get('path1');
        if (path1) {
          // Build the full URL path
          let fullPath = '/' + path1;
          const path2 = this.route.snapshot.paramMap.get('path2');
          const path3 = this.route.snapshot.paramMap.get('path3');
          const path4 = this.route.snapshot.paramMap.get('path4');
          
          if (path2) fullPath += '/' + path2;
          if (path3) fullPath += '/' + path3;
          if (path4) fullPath += '/' + path4;
          
          // Clean up any trailing slashes
          if (fullPath.endsWith('/')) {
            fullPath = fullPath.slice(0, -1);
          }
          
          // Add trailing slash to match the URL format in the data
          fullPath += '/';
          
          // Find category by URL
          this.findCategoryByUrl(fullPath);
        }
      },
      error: (error) => {
        console.error('Error fetching categories:', error);
      }
    });
  }
  
  // Find a category by its URL
  findCategoryByUrl(url: string): void {
    if (!this.categories || this.categories.length === 0) {
      return; // Wait for categories to load
    }
    
    // Recursive function to search through category tree
    const findCategory = (categories: any[]): number | null => {
      for (const category of categories) {
        if (category.url === url) {
          return category.id;
        }
        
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
      this.selectedCategoryId = categoryId;
    } else {
      // If URL doesn't match any category, default to Shop All
      this.selectedCategoryId = 0;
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
    this.selectedCategoryId = categoryId;
    this.currentPage = 0;
    
    // The navigation is now handled by the SideMenuComponent
    // which has access to the category URLs
    // The URL update is done there, no need to duplicate it here
  }
  
  onSearchChange(searchText: string): void {
    this.searchText = searchText;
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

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
  isLoading = true;
  searchText = '';
  selectedCategoryId: number | null = null;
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
    
    // Subscribe to route parameter changes
    this.route.paramMap.subscribe(params => {
      const categoryId = params.get('categoryId');
      if (categoryId) {
        this.selectedCategoryId = parseInt(categoryId, 10);
      } else {
        this.selectedCategoryId = null;
      }
      this.currentPage = 0;
    });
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
    // Update the URL to reflect selected category
    this.router.navigate(['/category', categoryId]);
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

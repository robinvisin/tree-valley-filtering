import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { RouterModule } from '@angular/router';
import { Product } from '@model/product.model';
import { ImageService } from '../../services/image.service';

@Component({
  selector: 'app-product-grid',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatPaginatorModule,
    RouterModule
  ],
  templateUrl: './product-grid.component.html',
  styleUrl: './product-grid.component.scss'
})
export class ProductGridComponent implements OnInit {
  @Input() products: Product[] = [];
  @Input() searchText = '';
  @Input() searchType = 'all';
  @Input() categoryId: number | null = null;
  @Input() sortBy = 'Alphabetical: A-Z';
  
  displayedProducts: Product[] = [];
  
  @Input() pageIndex = 0;
  @Input() pageSize = 30;
  @Output() pageChange = new EventEmitter<any>();

  pageSizeOptions = [30, 60, 90];
  length = 0; // Total number of items
  
  constructor(private imageService: ImageService) {}
  
  ngOnInit(): void {
    this.updateDisplayedProducts();
  }
  
  ngOnChanges(): void {
    this.updateDisplayedProducts();
  }
  
  updateDisplayedProducts(): void {
    // Apply filtering
    let filtered = this.products;
    
    if (this.searchText) {
      const searchTermLower = this.searchText.toLowerCase();
      
      switch(this.searchType) {
        case 'name':
          // Search only in product name
          filtered = filtered.filter(product => 
            product.name.toLowerCase().includes(searchTermLower)
          );
          break;
          
        case 'latin':
          // Search only in Latin name field
          filtered = filtered.filter(product => 
            product.fields && 
            product.fields['Latin Name'] && 
            product.fields['Latin Name'].toLowerCase().includes(searchTermLower)
          );
          break;
          
        case 'all':
        default:
          // Search in all fields (default behavior)
          filtered = filtered.filter(product => 
            product.name.toLowerCase().includes(searchTermLower) || 
            (product.fields && Object.values(product.fields).some(val => 
              val.toLowerCase().includes(searchTermLower)
            ))
          );
          break;
      }
    }
    
    // Set the total length for the paginator
    this.length = filtered.length;
    
    if (this.categoryId && this.categoryId !== 0) {
      filtered = filtered.filter(product => 
        product.categories.includes(this.categoryId!)
      );
    }
    
    // Update total length for the paginator after category filtering
    this.length = filtered.length;
    
    // Apply sorting
    switch (this.sortBy) {
      case 'Alphabetical: A-Z':
        filtered = [...filtered].sort((a, b) => {
          const latinNameA = a.fields?.['Latin Name'] || '';
          const latinNameB = b.fields?.['Latin Name'] || '';
          return latinNameA.localeCompare(latinNameB);
        });
        break;
      case 'Alphabetical: Z-A':
        filtered = [...filtered].sort((a, b) => {
          const latinNameA = a.fields?.['Latin Name'] || '';
          const latinNameB = b.fields?.['Latin Name'] || '';
          return latinNameB.localeCompare(latinNameA);
        });
        break;
      case 'Price: Low to High':
        filtered = [...filtered].sort((a, b) => a.price - b.price);
        break;
      case 'Price: High to Low':
        filtered = [...filtered].sort((a, b) => b.price - a.price);
        break;
      case 'Featured Items':
        // No sorting needed
        break;
      default:
        // Default to A-Z
        filtered = [...filtered].sort((a, b) => {
          const latinNameA = a.fields?.['Latin Name'] || '';
          const latinNameB = b.fields?.['Latin Name'] || '';
          return latinNameA.localeCompare(latinNameB);
        });
        break;
    }
    
    // Apply pagination
    const start = this.pageIndex * this.pageSize;
    this.displayedProducts = filtered.slice(start, start + this.pageSize);
  }
  
  get totalFilteredProducts(): number {
    return this.products.filter(product => {
      let matchesSearch = true;
      
      if (this.searchText) {
        const searchTermLower = this.searchText.toLowerCase();
        
        switch(this.searchType) {
          case 'name':
            // Search only in product name
            matchesSearch = product.name.toLowerCase().includes(searchTermLower);
            break;
            
          case 'latin':
            // Search only in Latin name field
            matchesSearch = product.fields && 
                           product.fields['Latin Name'] && 
                           product.fields['Latin Name'].toLowerCase().includes(searchTermLower);
            break;
            
          case 'all':
          default:
            // Search in all fields (default behavior)
            matchesSearch = product.name.toLowerCase().includes(searchTermLower) || 
                           (product.fields && Object.values(product.fields).some(val => 
                             val.toLowerCase().includes(searchTermLower)
                           ));
            break;
        }
      }
        
      const matchesCategory = !this.categoryId || this.categoryId === 0 || product.categories.includes(this.categoryId);
      
      return matchesSearch && matchesCategory;
    }).length;
  }
  
  get totalPages(): number {
    return Math.ceil(this.totalFilteredProducts / this.pageSize);
  }
  
  handlePageEvent(e: PageEvent) {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.pageChange.emit(e);
    this.updateDisplayedProducts();
  }
  
  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    const defaultUrl = this.imageService.getDefaultImageUrl();
    if (img.src !== defaultUrl) {
      img.src = defaultUrl;
    }
  }

  scrollToTop(): void {
    // Try smooth scrolling first
    try {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });
    } catch (error) {
      // Fallback for older browsers
      window.scrollTo(0, 0);
    }
    
    // Alternative methods for better browser support
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }
}

import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { Product } from '@model/product.model';

@Component({
  selector: 'app-product-grid',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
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
  @Input() sortBy = 'Featured Items';
  
  displayedProducts: Product[] = [];
  currentPage = 0;
  pageSize = 12;
  
  ngOnInit(): void {
    this.updateDisplayedProducts();
  }
  
  ngOnChanges(): void {
    this.currentPage = 0;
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
    
    if (this.categoryId && this.categoryId !== 0) {
      filtered = filtered.filter(product => 
        product.categories.includes(this.categoryId!)
      );
    }
    
    // Apply sorting
    switch (this.sortBy) {
      case 'Alphabetical: A-Z':
        filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'Alphabetical: Z-A':
        filtered = [...filtered].sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'Price: Low to High':
        filtered = [...filtered].sort((a, b) => a.price - b.price);
        break;
      case 'Price: High to Low':
        filtered = [...filtered].sort((a, b) => b.price - a.price);
        break;
      default: // 'Featured Items'
        // No sorting needed
        break;
    }
    
    // Apply pagination
    const start = this.currentPage * this.pageSize;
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
  
  onPageChange(page: number): void {
    this.currentPage = page;
    this.updateDisplayedProducts();
  }
}

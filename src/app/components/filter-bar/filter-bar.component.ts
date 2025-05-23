import { Component, Output, EventEmitter, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

export interface SearchFilter {
  text: string;
  searchType: string;
}

@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './filter-bar.component.html',
  styleUrl: './filter-bar.component.scss'
})
export class FilterBarComponent implements OnInit {
  @Input() title: string = 'Broadleaf Evergreens';
  @Input() description: string = '';
  @Input() set initialSearchText(value: string) {
    if (value && value.trim()) {
      this.searchText = value;
      // Emit search change when initial value is set
      setTimeout(() => this.onSearch(), 0);
    }
  }
  
  searchText = '';
  searchType = 'all';
  sortOption = 'Alphabetical: A-Z';
  
  ngOnInit(): void {
    // Load sort preference from session storage
    this.loadSortPreference();
  }

  @Output() searchChange = new EventEmitter<SearchFilter>();
  @Output() sortChange = new EventEmitter<string>();

  searchOptions = [
    { value: 'all', display: 'Search All Fields' },
    { value: 'name', display: 'Search by Common Name' },
    { value: 'latin', display: 'Search by Botanical Name' }
  ];

  sortOptions = [
    'Alphabetical: A-Z',
    'Alphabetical: Z-A',
    'Featured Items'
    // 'Price: Low to High',
    // 'Price: High to Low'
  ];

  onSearch(): void {
    this.searchChange.emit({ 
      text: this.searchText,
      searchType: this.searchType
    });
  }

  onSearchTypeChange(): void {
    if (this.searchText) {
      this.onSearch();
    }
  }

  onSortChange(): void {
    this.sortChange.emit(this.sortOption);
  }

  clearSearch(): void {
    this.searchText = '';
    this.searchChange.emit({ 
      text: '',
      searchType: this.searchType
    });
  }
  
  /**
   * Load sort preference from session storage
   */
  private loadSortPreference(): void {
    try {
      const savedSortBy = sessionStorage.getItem('sortBy');
      
      if (savedSortBy) {
        const validSortOptions = [
          'Alphabetical: A-Z',
          'Alphabetical: Z-A',
          'Featured Items'
        ];
        
        if (validSortOptions.includes(savedSortBy)) {
          this.sortOption = savedSortBy;
        }
      }
    } catch (error) {
      console.warn('Error loading sort preference from session storage:', error);
    }
  }
}

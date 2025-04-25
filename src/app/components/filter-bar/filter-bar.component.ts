import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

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
export class FilterBarComponent {
  searchText = '';
  sortOption = 'Featured Items';

  @Output() searchChange = new EventEmitter<string>();
  @Output() sortChange = new EventEmitter<string>();

  sortOptions = [
    'Featured Items',
    'Alphabetical: A-Z',
    'Alphabetical: Z-A',
    'Price: Low to High',
    'Price: High to Low'
  ];

  onSearch(): void {
    this.searchChange.emit(this.searchText);
  }

  onSortChange(): void {
    this.sortChange.emit(this.sortOption);
  }

  clearSearch(): void {
    this.searchText = '';
    this.searchChange.emit('');
  }
}

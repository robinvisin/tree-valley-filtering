import { Component, OnInit, Output, EventEmitter, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatTreeModule } from '@angular/material/tree';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { AppService } from '@service/app.service';
import { Category } from '@model/category.model';

@Component({
  selector: 'app-side-menu',
  standalone: true,
  imports: [CommonModule, MatListModule, MatIconModule, MatTreeModule, RouterModule],
  templateUrl: './side-menu.component.html',
  styleUrl: './side-menu.component.scss'
})
export class SideMenuComponent implements OnInit, OnChanges {
  categories: Category[] = [];
  @Input() categoryId: number | null = null;
  @Output() categorySelected = new EventEmitter<number>();
  selectedCategoryId: number | null = null;
  categoryMap: Map<number, Category> = new Map();
  
  constructor(
    private appService: AppService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    
    // Listen for route changes to update selected category
    this.route.paramMap.subscribe(params => {
      const categoryId = params.get('categoryId');
      if (categoryId) {
        this.selectedCategoryId = parseInt(categoryId, 10);
      } else {
        // Default to "Shop All" (id: 0) when no category is specified
        this.selectedCategoryId = 0;
        // Update URL to reflect default selection
        this.router.navigate(['/']);
      }
    });
  }
  
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['categoryId'] && changes['categoryId'].currentValue !== undefined) {
      this.selectedCategoryId = changes['categoryId'].currentValue;
    }
  }

  loadCategories(): void {
    this.appService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
        
        // Build category map for quick lookup
        this.categoryMap.clear();
        this.categories.forEach(cat => {
          this.categoryMap.set(cat.id, cat);
        });
        
        // If selectedCategoryId is null, default to "Shop All"
        if (this.selectedCategoryId === null) {
          this.selectedCategoryId = 0; // Shop All id
          this.categorySelected.emit(0);
        }
      },
      error: (error) => {
        console.error('Error fetching categories:', error);
      }
    });
  }

  selectCategory(categoryId: number): void {
    this.selectedCategoryId = categoryId;
    const category = this.categoryMap.get(categoryId);
    
    if (categoryId === 0) {
      // "Shop All" - navigate to home
      this.router.navigate(['/']);
    } else if (category && category.url) {
      // Use the category's URL if available
      // Remove the leading slash if present for Angular router
      const cleanUrl = category.url.startsWith('/') ? category.url.substring(1) : category.url;
      this.router.navigate([cleanUrl]);
    } else {
      // Fallback to our standard route pattern
      this.router.navigate(['/category', categoryId]);
    }
    
    this.categorySelected.emit(categoryId);
  }
  
  toggleExpand(category: Category, event: Event): void {
    event.stopPropagation();
    category.expanded = !category.expanded;
  }
  
  hasChildren(category: Category): boolean {
    return category.children && category.children.length > 0;
  }
  
  getCategoryIcon(category: Category): string {
    if (!this.hasChildren(category)) {
      return '';
    }
    return category.expanded ? 'expand_more' : 'chevron_right';
  }
}

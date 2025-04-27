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
      } else if (this.router.url === '/') {
        // Only set default category on root URL
        this.selectedCategoryId = 0;
      }
      // Removed automatic navigation to root URL to prevent redirect loop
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
    
    // First emit the event so parent components can update right away
    this.categorySelected.emit(categoryId);
    
    // Now handle navigation
    if (categoryId === 0) {
      // "Shop All" - navigate to home
      this.router.navigate(['/']);
    } else if (category) {
      // Use the category's URL if available, or create a URL from the category name
      let targetUrl: string;
      
      if (category.url) {
        // Log for debugging
        console.log('Navigating to category URL:', category.url, 'for category:', category.name);
        
        // Use the category's URL if available
        // Remove the leading slash if present for Angular router
        // Also remove trailing slash for consistency
        let cleanUrl = category.url;
        if (cleanUrl.startsWith('/')) {
          cleanUrl = cleanUrl.substring(1);
        }
        if (cleanUrl.endsWith('/')) {
          cleanUrl = cleanUrl.slice(0, -1);
        }
        
        targetUrl = cleanUrl;
      } else {
        // Create a URL slug from the category name
        targetUrl = category.name.toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        
        console.log('Created URL slug from category name:', targetUrl);
      }
      
      // For empty URLs, navigate to root
      if (!targetUrl) {
        this.router.navigate(['/']);
      } else {
        console.log('Navigating to:', targetUrl);
        this.router.navigate([targetUrl]);
      }
    } else {
      // Category not found - stay on current page
      console.log('Category not found for ID:', categoryId, '- staying on current page');
      // No navigation, just update the selection state
    }
  }
  
  toggleExpand(category: Category, event: Event): void {
    event.stopPropagation();
    category.expanded = !category.expanded;
  }
  
  hasChildren(category: Category): boolean {
    return category.children && category.children.length > 0;
  }
  
  // We no longer need this method as we're using text symbols directly in the template
  // The template now uses {{ category.expanded ? '−' : '+' }}
}

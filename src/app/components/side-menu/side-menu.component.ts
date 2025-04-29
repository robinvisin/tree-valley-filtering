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
      
      // Expand parent categories when a subcategory is selected
      if (this.selectedCategoryId && this.categoryMap.size > 0) {
        this.expandParentCategories(this.selectedCategoryId);
      }
    }
  }

  loadCategories(): void {
    this.appService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
        
        // Build category map for quick lookup (including all children)
        this.categoryMap.clear();
        this.buildCategoryMap(this.categories);
        
        // If selectedCategoryId is null, default to "Shop All"
        if (this.selectedCategoryId === null) {
          this.selectedCategoryId = 0; // Shop All id
          this.categorySelected.emit(0);
        } else if (this.selectedCategoryId !== 0) {
          // If a category is already selected (e.g., from URL), expand its parent categories
          this.expandParentCategories(this.selectedCategoryId);
        }
      },
      error: (error) => {
        console.error('Error fetching categories:', error);
      }
    });
  }
  
  // Recursively add all categories and their children to the map
  private buildCategoryMap(categories: Category[]): void {
    if (!categories || categories.length === 0) return;
    
    for (const category of categories) {
      // Add this category to the map
      this.categoryMap.set(category.id, category);
      
      // Recursively process children
      if (category.children && category.children.length > 0) {
        this.buildCategoryMap(category.children);
      }
    }
  }

  selectCategory(categoryId: number): void {
    this.selectedCategoryId = categoryId;
    const category = this.categoryMap.get(categoryId);
    console.log("select category", category, this.categoryMap);
    
    // Expand parent categories when a subcategory is selected
    this.expandParentCategories(categoryId);
    
    // Emit the event so parent components can update right away
    this.categorySelected.emit(categoryId);
    
    // Handle navigation manually instead of using routerLink
    if (categoryId === 0) {
      // "Shop All" - navigate to home
      this.router.navigate(['/']);
    } else if (category && category.url) {
      // Use the category's URL if available
      let cleanUrl = category.url;
      if (cleanUrl.startsWith('/')) {
        cleanUrl = cleanUrl.substring(1);
      }
      if (cleanUrl.endsWith('/')) {
        cleanUrl = cleanUrl.slice(0, -1);
      }
      
      this.router.navigate([cleanUrl]);
    } else if (category) {
      // Create a URL slug from the category name
      const targetUrl = category.name.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      
      this.router.navigate([targetUrl]);
    }
  }
  
  // Helper method to get routerLink for category
  getCategoryRouterLink(category: Category): string[] {
    if (!category || category.id === 0) {
      return ['/'];
    }
    
    if (category.url) {
      let cleanUrl = category.url;
      if (cleanUrl.startsWith('/')) {
        cleanUrl = cleanUrl.substring(1);
      }
      if (cleanUrl.endsWith('/')) {
        cleanUrl = cleanUrl.slice(0, -1);
      }
      return [cleanUrl];
    }
    
    return [''];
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
  
  // Find and expand all parent categories of a given category
  private expandParentCategories(categoryId: number): void {
    if (!categoryId || categoryId === 0 || !this.categories || this.categories.length === 0) {
      return;
    }
    
    // Find the category in the tree and expand its parent categories
    const findAndExpand = (categories: Category[], targetId: number, parentPath: Category[] = []): boolean => {
      for (const category of categories) {
        // Check if this is the target category
        if (category.id === targetId) {
          // Expand all categories in the parent path
          parentPath.forEach(parent => {
            parent.expanded = true;
          });
          return true;
        }
        
        // Check children if they exist
        if (category.children && category.children.length > 0) {
          // Create a new parent path that includes this category
          const newPath = [...parentPath, category];
          if (findAndExpand(category.children, targetId, newPath)) {
            return true;
          }
        }
      }
      
      return false;
    };
    
    findAndExpand(this.categories, categoryId);
  }
}

import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss'
})
export class PaginationComponent {
  @Input() currentPage = 0;
  @Input() totalPages = 0;
  @Input() pageSize = 30;
  @Input() length = 0;
  @Output() pageChange = new EventEmitter<PageEvent>();
  
  get pages(): number[] {
    const pageArray: number[] = [];
    const maxVisiblePages = 5;
    
    if (this.totalPages <= maxVisiblePages) {
      // If total pages is less than max visible, show all pages
      for (let i = 0; i < this.totalPages; i++) {
        pageArray.push(i);
      }
    } else {
      // Always include first page
      pageArray.push(0);
      
      // Calculate the start and end of the visible page range
      let start = Math.max(1, this.currentPage - 1);
      let end = Math.min(this.totalPages - 2, this.currentPage + 1);
      
      // Adjust the range if current page is near the start or end
      if (this.currentPage <= 1) {
        end = 3;
      } else if (this.currentPage >= this.totalPages - 2) {
        start = this.totalPages - 4;
      }
      
      // Add ellipsis if needed at the start
      if (start > 1) {
        pageArray.push(-1); // -1 represents ellipsis
      }
      
      // Add the visible pages
      for (let i = start; i <= end; i++) {
        pageArray.push(i);
      }
      
      // Add ellipsis if needed at the end
      if (end < this.totalPages - 2) {
        pageArray.push(-1); // -1 represents ellipsis
      }
      
      // Always include last page
      pageArray.push(this.totalPages - 1);
    }
    
    return pageArray;
  }
  
  onPageClick(page: number): void {
    if (page !== this.currentPage) {
      this.emitPageEvent(page);
    }
  }
  
  onFirst(): void {
    if (this.currentPage !== 0) {
      this.emitPageEvent(0);
    }
  }
  
  onPrevious(): void {
    if (this.currentPage > 0) {
      this.emitPageEvent(this.currentPage - 1);
    }
  }
  
  onNext(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.emitPageEvent(this.currentPage + 1);
    }
  }
  
  onLast(): void {
    if (this.currentPage !== this.totalPages - 1) {
      this.emitPageEvent(this.totalPages - 1);
    }
  }

  private emitPageEvent(pageIndex: number): void {
    const pageEvent: PageEvent = {
      pageIndex: pageIndex,
      pageSize: this.pageSize,
      length: this.length
    };
    this.pageChange.emit(pageEvent);
  }
}

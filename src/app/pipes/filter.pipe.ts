import { Pipe, PipeTransform } from '@angular/core';
import { Product } from '@model/product.model';

@Pipe({
  name: 'filter',
  standalone: true
})
export class FilterPipe implements PipeTransform {

  transform(items: Product[], searchText: string, categoryIds?: number[]): Product[] {
    if (!items) return [];
    if (!searchText && (!categoryIds || categoryIds.length === 0)) return items;

    searchText = searchText ? searchText.toLowerCase() : '';

    return items.filter(item => {
      // Filter by search text
      const matchesSearchText = !searchText || 
        item.name.toLowerCase().includes(searchText) || 
        (item.fields && Object.values(item.fields).some(val => 
          val.toLowerCase().includes(searchText)
        ));

      // Filter by category
      const matchesCategory = !categoryIds || categoryIds.length === 0 || 
        categoryIds.some(catId => item.categories.includes(catId));

      return matchesSearchText && matchesCategory;
    });
  }
}

import { Pipe, PipeTransform } from '@angular/core';
import { Product } from '@model/product.model';

@Pipe({
  name: 'filter',
  standalone: true
})
export class FilterPipe implements PipeTransform {

  transform(items: Product[], searchText: string, categoryId?: number | null): Product[] {
    if (!items) return [];
    if (!searchText && (!categoryId || categoryId === 0)) return items;

    searchText = searchText ? searchText.toLowerCase() : '';

    return items.filter(item => {
      // Filter by search text
      const matchesSearchText = !searchText || 
        item.name.toLowerCase().includes(searchText) || 
        (item.fields && Object.values(item.fields).some(val => 
          val.toLowerCase().includes(searchText)
        ));

      // Filter by category (0 is "Shop All" which doesn't filter)
      const matchesCategory = !categoryId || categoryId === 0 || 
        item.categories.includes(categoryId);

      return matchesSearchText && matchesCategory;
    });
  }
}

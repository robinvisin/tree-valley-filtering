import { Pipe, PipeTransform } from '@angular/core';
import { Product } from '@model/product.model';

@Pipe({
  name: 'filter',
  standalone: true
})
export class FilterPipe implements PipeTransform {

  transform(items: Product[], searchText: string, categoryId?: number | null, searchType: string = 'all'): Product[] {
    if (!items) return [];
    if (!searchText && (!categoryId || categoryId === 0)) return items;

    searchText = searchText ? searchText.toLowerCase() : '';

    return items.filter(item => {
      // Filter by search text based on search type
      let matchesSearchText = true;
      
      if (searchText) {
        switch(searchType) {
          case 'name':
            // Search only in product name
            matchesSearchText = item.name.toLowerCase().includes(searchText);
            break;
            
          case 'latin':
            // Search only in Latin name field
            matchesSearchText = item.fields && 
                               item.fields['Latin Name'] && 
                               item.fields['Latin Name'].toLowerCase().includes(searchText);
            break;
            
          case 'all':
          default:
            // Search in all fields (default behavior)
            matchesSearchText = item.name.toLowerCase().includes(searchText) || 
                              (item.fields && Object.values(item.fields).some(val => 
                                val.toLowerCase().includes(searchText)
                              ));
            break;
        }
      }

      // Filter by category (0 is "Shop All" which doesn't filter)
      const matchesCategory = !categoryId || categoryId === 0 || 
        item.categories.includes(categoryId);

      return matchesSearchText && matchesCategory;
    });
  }
}

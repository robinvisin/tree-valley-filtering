import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ImageService {
  private readonly DEFAULT_IMAGE_URL = 'https://cdn11.bigcommerce.com/s-e1jkv5nh46/content/tree_valley_logo.svg';

  constructor() {}

  /**
   * Returns the provided image URL if valid, otherwise returns the default image
   */
  getProductImageUrl(imageUrl: string | undefined | null): string {
    if (!imageUrl || imageUrl.trim() === '' || imageUrl === 'null' || imageUrl === 'undefined' || imageUrl.indexOf('ProductDefault') > -1) {
      return this.DEFAULT_IMAGE_URL;
    }
    return imageUrl;
  }

  getDefaultImageUrl(): string {
    return this.DEFAULT_IMAGE_URL;
  }
}
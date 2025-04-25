import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ConnectionService } from './connection.service';

@Injectable({
  providedIn: 'root'
})
export class AppService {
  constructor(
    private connection: ConnectionService
  ) { }

  getCategories(): Observable<any> {
    return this.connection.get('https://d3vz8ze2xh0maa.cloudfront.net/e1jkv5nh46/categories.json')
      .pipe(catchError(error => this.handleError('Error fetching categories', error)));
  }

  getProducts(): Observable<any> {
    return this.connection.get('https://d3vz8ze2xh0maa.cloudfront.net/e1jkv5nh46/all_plants.json')
      .pipe(catchError(error => this.handleError('Error fetching products', error)));
  }

  public handleError(operation = 'operation', error: any) {
    console.error(`${operation} failed: ${error.message}`);
    return throwError(() => error);
  }
}
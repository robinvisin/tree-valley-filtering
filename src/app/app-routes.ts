import { Routes } from '@angular/router';
import { HomeComponent } from './views/home/home.component';

export const routes: Routes = [
  { 
    path: '', 
    component: HomeComponent,
    data: { categoryId: 0 } // Shop All (default)
  },
  // Special route for search.php format with query parameters (legacy support)
  {
    path: 'search.php',
    component: HomeComponent,
    data: { isSearchRoute: true }
  },
  // For category URLs - support all nesting levels with query parameters
  {
    path: ':path1',
    component: HomeComponent
  },
  {
    path: ':path1/:path2',
    component: HomeComponent
  },
  {
    path: ':path1/:path2/:path3',
    component: HomeComponent
  },
  {
    path: ':path1/:path2/:path3/:path4',
    component: HomeComponent
  },
  // fallback to the default route (Shop All)
  { 
    path: '**', 
    redirectTo: ''
  }
];
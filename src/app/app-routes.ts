import { Routes } from '@angular/router';
import { HomeComponent } from './views/home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'category/:categoryId', component: HomeComponent },
  // fallback to a specific route
  { path: '**', redirectTo: ''}
];
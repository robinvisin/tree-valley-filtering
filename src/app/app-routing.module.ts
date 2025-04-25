import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { provideRouter } from '@angular/router';

import { HomeComponent } from '@view/home/home.component';

const routes: Routes = [
  { 
    path: '', 
    component: HomeComponent,
    data: { categoryId: 0 } // Shop All (default)
  },
  { 
    path: 'category/:categoryId', 
    component: HomeComponent 
  },
  // For category URLs - support all nesting levels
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

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
  providers: [provideRouter(routes)]
})
export class AppRoutingModule { }

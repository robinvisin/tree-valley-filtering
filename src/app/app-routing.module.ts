import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { provideRouter } from '@angular/router';

import { HomeComponent } from '@view/home/home.component';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'category/:categoryId', component: HomeComponent },
  // fallback to a specific route
  { path: '**', redirectTo: ''}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
  providers: [provideRouter(routes)]
})
export class AppRoutingModule { }

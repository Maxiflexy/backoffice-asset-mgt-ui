import { Routes } from '@angular/router';
import { Home } from './home';

export const HomeRoutes: Routes = [
  {
    path: '',
    component: Home,
    children: [
      {
        path: '',
        redirectTo: 'products-list',
        pathMatch: 'full',
      },
      {
        path: 'products-list',
        loadComponent: () =>
          import('./products-list/products-list').then((m) => m.ProductsList),
      },
      {
        path: 'product-categories',
        loadComponent: () =>
          import('./product-categories/product-categories').then((m) => m.ProductCategories),
      },
    ],
  },
];

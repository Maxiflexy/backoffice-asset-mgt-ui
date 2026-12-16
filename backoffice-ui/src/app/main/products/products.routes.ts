import { Routes } from '@angular/router';
import { Products } from './products';

export const ProductsRoutes: Routes = [
  {
    path: '',
    component: Products,
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },
      {
        path: 'home',
        loadChildren: () => import('./home/home.routes').then((m) => m.HomeRoutes),
      },
      {
        path: 'product-details',
        loadChildren: () =>
          import('./product-details/product-details.routes').then(
            (m) => m.productDetailsRoutes,
          ),
      },
      {
        path: 'category-details',
        loadChildren: () =>
          import('./category-details/category-details.routes').then(
            (m) => m.categoryDetailsRoutes,
          ),
      },
      {
        path: '**',
        redirectTo: 'home',
        pathMatch: 'full',
      },
    ],
  },
];

import { Routes } from '@angular/router';
import { ProductDetails } from './product-details';

export const productDetailsRoutes: Routes = [
  {
    path: '',
    component: ProductDetails,
    children: [
      { path: '', redirectTo: 'create', pathMatch: 'full' },
      {
        path: 'create',
        loadComponent: () => import('./create/create').then((m) => m.Create),
      },
      {
        path: 'view',
        loadComponent: () => import('./view/view').then((m) => m.View),
      },
      {
        path: 'nav',
        loadComponent: () => import('./nav/nav').then((m) => m.Nav),
      },
    ],
  },
];

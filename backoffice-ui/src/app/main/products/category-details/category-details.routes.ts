import { Routes } from '@angular/router';
import { CategoryDetails } from './category-details';

export const categoryDetailsRoutes: Routes = [
  {
    path: '',
    component: CategoryDetails,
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
    ],
  },
];

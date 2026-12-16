import { Routes } from '@angular/router';
import { LimitConfig } from './limit-config';

export const LimitConfigRoutes: Routes = [
  {
    path: '',
    component: LimitConfig,
    children: [
      {
        path: '',
        redirectTo: 'view',
        pathMatch: 'full',
      },
      {
        path: 'view',
        loadComponent: () => import('./view/view').then((m) => m.View),
      },
      {
        path: 'edit-default-limit',
        loadComponent: () =>
          import('./edit-default-limit/edit-default-limit').then((m) => m.EditDefaultLimit),
      },
      {
        path: '**',
        redirectTo: 'view',
        pathMatch: 'full',
      },
    ],
  },
];

import { Routes } from '@angular/router';
import { RoleDetails } from './role-details';

export const roleDetailsRoutes: Routes = [
  {
    path: '',
    component: RoleDetails,
    children: [
      { path: '', redirectTo: 'view', pathMatch: 'full' },
      {
        path: 'view',
        loadComponent: () => import('./view/view').then((m) => m.View),
      },
      {
        path: 'edit',
        loadComponent: () => import('./create/create').then((m) => m.Create),
      },
      {
        path: 'create',
        loadComponent: () => import('./create/create').then((m) => m.Create),
      },
    ],
  },
];

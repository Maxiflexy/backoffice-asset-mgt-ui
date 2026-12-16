import { Routes } from '@angular/router';
import { Disbursement } from './disbursement';

export const DisbursementRoutes: Routes = [
  {
    path: '',
    component: Disbursement,
    children: [
      {
        path: '',
        redirectTo: 'list',
        pathMatch: 'full',
      },
      {
        path: 'list',
        loadComponent: () => import('./list/list').then((m) => m.List),
      },
      {
        path: 'details',
        loadComponent: () => import('./details/details').then((m) => m.Details),
      },
      {
        path: '**',
        redirectTo: 'list',
        pathMatch: 'full',
      },
    ],
  },
];

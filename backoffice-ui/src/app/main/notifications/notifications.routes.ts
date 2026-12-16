import { Routes } from '@angular/router';
import { Notifications } from './notifications';

export const NotificationsRoutes: Routes = [
  {
    path: '',
    component: Notifications,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      {
        path: 'home',
        loadChildren: () => import('./home/home.routes').then((m) => m.HomeRoutes),
      },
      {
        path: 'create',
        loadChildren: () => import('./create/create.routes').then((m) => m.CreateRoutes),
      },
      {
        path: 'details/:id',
        loadChildren: () => import('./details/details.routes').then((m) => m.DetailsRoutes),
      },
      { path: '**', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
];

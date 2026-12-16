import { Routes } from '@angular/router';

export const DetailsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./details').then((m) => m.NotificationsDetails),
  },
];

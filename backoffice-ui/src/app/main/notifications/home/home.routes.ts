import { Routes } from '@angular/router';

export const HomeRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home').then((m) => m.NotificationsHome),
  },
];

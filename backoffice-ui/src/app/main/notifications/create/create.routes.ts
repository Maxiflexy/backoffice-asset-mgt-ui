import { Routes } from '@angular/router';

export const CreateRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./create').then((m) => m.NotificationsCreate),
  },
];

import { Routes } from '@angular/router';
import { Onboarding } from './onboarding';

export const routes: Routes = [
  {
    path: '',
    component: Onboarding,
    children: [
      {
        path: '',
        redirectTo: 'enter-details',
        pathMatch: 'full',
      },
      {
        path: 'enter-details',
        loadComponent: () => import('./enter-details/enter-details').then((m) => m.EnterDetails),
      },
      {
        path: 'set-password',
        loadComponent: () =>
          import('../shared/set-password/set-password').then((m) => m.SetPassword),
      },
    ],
  },
];

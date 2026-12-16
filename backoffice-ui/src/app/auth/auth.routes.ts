import { Routes } from '@angular/router';
import { Auth } from './auth';

export const routes: Routes = [
  {
    path: '',
    component: Auth,
    children: [
      {
        path: '',
        redirectTo: 'onboarding',
        pathMatch: 'full',
      },
      {
        path: 'onboarding',
        loadChildren: () => import('./onboarding/onboarding.routes').then((m) => m.routes),
      },
      {
        path: 'forgot-password',
        loadChildren: () =>
          import('./forgot-password/forgot-password.routes').then((m) => m.routes),
      },
      {
        path: 'reset-2fa',
        loadComponent: () => import('./reset-two-fa/reset-two-fa').then((m) => m.ResetTwoFa),
      },
    ],
  },
];

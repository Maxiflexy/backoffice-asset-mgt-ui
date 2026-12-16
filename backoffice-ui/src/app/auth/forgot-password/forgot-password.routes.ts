import { Routes } from '@angular/router';
import { ForgotPassword } from './forgot-password';

export const routes: Routes = [
  {
    path: '',
    component: ForgotPassword,
    children: [
      {
        path: '',
        redirectTo: 'enter-email',
        pathMatch: 'full',
      },
      {
        path: 'enter-email',
        loadComponent: () => import('./enter-email/enter-email').then((m) => m.EnterEmail),
      },
      {
        path: 'verify-email',
        loadComponent: () => import('./verify-email/verify-email').then((m) => m.VerifyEmail),
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('../shared/set-password/set-password').then((m) => m.SetPassword),
      },
    ],
  },
];

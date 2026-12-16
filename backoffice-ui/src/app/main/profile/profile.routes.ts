import { Routes } from '@angular/router';
import { Profile } from './profile';

export const ProfileRoutes: Routes = [
  {
    path: '',
    component: Profile,
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },

      {
        path: 'home',
        loadComponent: () => import('./home/home').then((m) => m.Home),
      },

      {
        path: 'reset-password',
        loadComponent: () => import('./reset-password/reset-password').then((m) => m.ResetPassword),
      },

      {
        path: 'verify-email',
        loadComponent: () => import('./verify-email/verify-email').then((m) => m.VerifyEmail),
      },
      {
        path: 'two-factor-auth',
        loadComponent: () =>
          import('./two-factor-auth/two-factor-auth').then((m) => m.TwoFactorAuth),
      },
    ],
  },
];

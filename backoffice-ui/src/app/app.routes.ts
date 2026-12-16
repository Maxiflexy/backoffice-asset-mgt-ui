import { Routes } from '@angular/router';
import { loginGuard } from './core/guards/login-guard';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  {
    path: 'login',
    canActivate: [loginGuard],
    loadComponent: () => import('./auth/login/login').then((m) => m.Login),
  },

  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes').then((m) => m.routes),
  },

  // The backend's 2FA reset email links here (?verificationCode=&email=); query params carry over.
  {
    path: 'onboard/reset-twoFa',
    redirectTo: '/auth/reset-2fa',
  },

  {
    path: 'app',
    canActivate: [authGuard],
    loadChildren: () => import('./main/main.routes').then((m) => m.MainRoutes),
  },
];

import { Routes } from '@angular/router';
import { Settings } from './settings';

export const SettingsRoutes: Routes = [
  {
    path: '',
    component: Settings,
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
        path: 'support',
        loadComponent: () => import('./support/support').then((m) => m.Support),
      },
      {
        path: 'charges',
        loadComponent: () => import('./charges/charges').then((m) => m.Charges),
      },
      {
        path: 'limit-config',
        loadChildren: () =>
          import('./limit-config/limit-config.routes').then((m) => m.LimitConfigRoutes),
      },
      {
        path: 'banners',
        loadChildren: () => import('./banners/banners.routes').then((m) => m.BannersRoutes),
      },
    ],
  },
];

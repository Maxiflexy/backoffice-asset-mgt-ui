import { Routes } from '@angular/router';
import { Analytics } from './analytics';

export const AnalyticsRoutes: Routes = [
  {
    path: '',
    component: Analytics,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      {
        path: 'home',
        loadComponent: () => import('./home/home').then((m) => m.AnalyticsHome),
      },
      { path: '**', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
];

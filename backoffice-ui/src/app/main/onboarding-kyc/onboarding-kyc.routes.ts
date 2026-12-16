import { Routes } from '@angular/router';
import { OnboardingKyc } from './onboarding-kyc';

export const OnboardingKycRoutes: Routes = [
  {
    path: '',
    component: OnboardingKyc,
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },
      {
        path: 'home',
        loadChildren: () => import('./home/home.routes').then((m) => m.HomeRoutes),
      },
      {
        path: 'customer-kyc-details',
        loadChildren: () =>
          import('./customer-kyc-details/customer-kyc-details.routes').then(
            (m) => m.CustomerKycDetailsRoutes,
          ),
      },
      {
        path: '**',
        redirectTo: 'home',
        pathMatch: 'full',
      },
    ],
  },
];

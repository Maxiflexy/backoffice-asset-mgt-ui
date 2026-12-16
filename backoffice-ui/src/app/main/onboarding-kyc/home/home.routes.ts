import { Routes } from '@angular/router';
import { Home } from './home';

export const HomeRoutes: Routes = [
  {
    path: '',
    component: Home,
    children: [
      {
        path: '',
        redirectTo: 'onboarding',
        pathMatch: 'full',
      },
      {
        path: 'onboarding',
        loadComponent: () =>
          import('./onboarding-list/onboarding-list').then((m) => m.OnboardingList),
      },
      {
        path: 'kyc-verification',
        loadComponent: () =>
          import('./kyc-verification/kyc-verification').then((m) => m.KycVerification),
      },
      {
        path: 'update-requests',
        loadComponent: () =>
          import('./update-requests/update-requests').then((m) => m.UpdateRequests),
      },
    ],
  },
];

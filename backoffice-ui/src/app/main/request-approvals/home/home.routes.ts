import { Routes } from '@angular/router';
import { Home } from './home';

export const HomeRoutes: Routes = [
  {
    path: '',
    component: Home,
    children: [
      {
        path: '',
        redirectTo: 'pending',
        pathMatch: 'full',
      },
      {
        path: 'pending',
        loadComponent: () =>
          import('../pending-request/pending-request').then((m) => m.PendingRequest),
      },
      {
        path: 'approved',
        loadComponent: () =>
          import('../approved-request/approved-request').then((m) => m.ApprovedRequest),
      },
      {
        path: 'failed',
        data: { status: 'COMPLETED_WITH_ERROR' },
        loadComponent: () =>
          import('../approved-request/approved-request').then((m) => m.ApprovedRequest),
      },
      {
        path: 'declined',
        loadComponent: () =>
          import('../declined-request/declined-request').then((m) => m.DeclinedRequest),
      },
    ],
  },
];

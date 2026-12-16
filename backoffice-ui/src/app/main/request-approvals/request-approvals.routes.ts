import { Routes } from '@angular/router';
import { RequestApprovals } from './request-approvals';

export const RequestApprovalsRoutes: Routes = [
  {
    path: '',
    component: RequestApprovals,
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
        path: 'approval-details',
        loadComponent: () =>
          import('./approval-details/approval-details').then((m) => m.ApprovalDetails),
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

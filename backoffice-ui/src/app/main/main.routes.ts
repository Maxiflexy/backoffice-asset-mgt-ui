import { Routes } from '@angular/router';
import { Main } from './main';

export const MainRoutes: Routes = [
  {
    path: '',
    component: Main,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        data: { title: 'Dashboard' },
        loadChildren: () =>
          import('./dashboard/dashboard.routes').then(m => m.DashboardRoutes),
      },
      {
        path: 'audit-trail',
        data: { title: 'Audit Trail' },
        loadComponent: () => import('./audit-trail/audit-trail').then((m) => m.AuditTrail),
      },
      {
        path: 'onboarding-kyc',
        data: { title: 'Onboarding & KYC' },
        loadChildren: () =>
          import('./onboarding-kyc/onboarding-kyc.routes').then((m) => m.OnboardingKycRoutes),
      },
      {
        path: 'transactions',
        data: { title: 'Transactions' },
        loadChildren: () =>
          import('./transactions/transactions.routes').then((m) => m.TransactionRoutes),
      },
      {
        path: 'products',
        data: { title: 'Product Management' },
        loadChildren: () => import('./products/products.routes').then((m) => m.ProductsRoutes),
      },
      {
        path: 'customers',
        data: { title: 'Customer Management' },
        loadChildren: () => import('./customers/customers.routes').then((m) => m.CustomersRoutes),
      },
      {
        path: 'users-and-roles',
        data: { title: 'Users & Role Management' },
        loadChildren: () =>
          import('./users-and-roles/users-and-roles.routes').then((m) => m.UsersAndRolesRoutes),
      },
      {
        path: 'request-approvals',
        data: { title: 'Request Approvals' },
        loadChildren: () =>
          import('./request-approvals/request-approvals.routes').then(
            (m) => m.RequestApprovalsRoutes,
          ),
      },
      {
        path: 'profile',
        data: { title: 'Profile' },
        loadChildren: () => import('./profile/profile.routes').then((m) => m.ProfileRoutes),
      },
      {
        path: 'settings',
        data: { title: 'Settings' },
        loadChildren: () => import('./settings/settings.routes').then((m) => m.SettingsRoutes),
      },
      {
        path: 'faqs',
        data: { title: 'FAQs' },
        loadComponent: () => import('./faq/faq').then((m) => m.Faq),
      },
      {
        path: 'disbursement',
        data: { title: 'Disbursement' },
        loadChildren: () =>
          import('./disbursement/disbursement.routes').then((m) => m.DisbursementRoutes),
      },
      {
        path: 'notifications',
        data: { title: 'Push Notifications' },
        loadChildren: () =>
          import('./notifications/notifications.routes').then((m) => m.NotificationsRoutes),
      },
      {
        path: 'analytics',
        data: { title: 'Analytics' },
        loadChildren: () =>
          import('./analytics/analytics.routes').then((m) => m.AnalyticsRoutes),
      },
      {
        path: 'referrals',
        data: { title: 'Referrals' },
        loadComponent: () => import('./referrals/referrals').then((m) => m.Referrals),
      },
    ],
  },
];

import { Routes } from '@angular/router';
import { CustomerDetails } from './customer-details';
import { Portfolio } from './customer-details-tabs/portfolio/portfolio';
import { CustomerLiquidations } from './customer-details-tabs/customer-liquidations/customer-liquidations';
import { CustomerInvestmentPurchases } from './customer-details-tabs/customer-investment-purchases/customer-investment-purchases';
import { CustomerTransactions } from './customer-details-tabs/customer-transactions/customer-transactions';
import { EmergencyContacts } from './customer-details-tabs/emergency-contacts/emergency-contacts';
import { CustomerAuditTrails } from './customer-details-tabs/customer-audit-trails/customer-audit-trails';

export const CustomerDetailsRoutes: Routes = [
  {
    path: '',
    component: CustomerDetails,
    children: [
      {
        path: '',
        redirectTo: 'portfolio',
        pathMatch: 'full',
      },
      {
        path: 'portfolio',
        loadComponent: () =>
          import('./customer-details-tabs/portfolio/portfolio').then((m) => m.Portfolio),
      },
      {
        path: 'liquidations',
        loadComponent: () =>
          import('./customer-details-tabs/customer-liquidations/customer-liquidations').then(
            (m) => m.CustomerLiquidations,
          ),
      },
      {
        path: 'investment-purchases',
        loadComponent: () =>
          import('./customer-details-tabs/customer-investment-purchases/customer-investment-purchases').then(
            (m) => m.CustomerInvestmentPurchases,
          ),
      },
      {
        path: 'transactions',
        loadComponent: () =>
          import('./customer-details-tabs/customer-transactions/customer-transactions').then(
            (m) => m.CustomerTransactions,
          ),
      },
      {
        path: 'emergency-contact',
        loadComponent: () =>
          import('./customer-details-tabs/emergency-contacts/emergency-contacts').then(
            (m) => m.EmergencyContacts,
          ),
      },
      {
        path: 'audit-trails',
        loadComponent: () =>
          import('./customer-details-tabs/customer-audit-trails/customer-audit-trails').then(
            (m) => m.CustomerAuditTrails,
          ),
      },
      {
        path: 'limits',
        loadComponent: () =>
          import('./customer-details-tabs/customer-limits/customer-limits').then(
            (m) => m.CustomerLimits,
          ),
      },
      {
        path: '**',
        redirectTo: 'portfolio',
        pathMatch: 'full',
      },
    ],
  },
];

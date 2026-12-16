import { Routes } from '@angular/router';
import { Transactions } from './transactions';

export const TransactionRoutes: Routes = [
  {
    path: '',
    component: Transactions,
    children: [
      {
        path: '',
        redirectTo: 'all-transactions',
        pathMatch: 'full',
      },
      {
        path: 'all-transactions',
        data: { title: 'All Transactions' },
        loadComponent: () =>
          import('./all-transactions/all-transactions').then((m) => m.AllTransactions),
      },
      {
        path: 'investment-purchases',
        data: { title: 'Investment Purchases' },
        loadComponent: () =>
          import('./investment-purchases/investment-purchases').then((m) => m.InvestmentPurchases),
      },

      {
        path: 'liquidations',
        data: { title: 'Liquidations' },
        loadComponent: () => import('./liquidations/liquidations').then((m) => m.Liquidations),
      },
    ],
  },
];

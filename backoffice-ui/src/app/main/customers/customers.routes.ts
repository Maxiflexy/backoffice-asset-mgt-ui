import { Routes } from '@angular/router';
import { Customers } from './customers';
import { CustomerDetails } from './customer-details/customer-details';
import { Title } from '@angular/platform-browser';

export const CustomersRoutes: Routes = [
  {
    path: '',
    component: Customers,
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
        path: 'customer-details',
        loadChildren: () =>
          import('./customer-details/customer-details.routes').then((m) => m.CustomerDetailsRoutes),
      },
      {
        path: 'user-group-details',
        loadChildren: () =>
          import('./user-group-details/user-group-details.routes').then(
            (m) => m.userGroupDetailsRoutes,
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

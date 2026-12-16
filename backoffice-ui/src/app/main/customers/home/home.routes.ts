import { Routes } from '@angular/router';
import { Home } from './home';
import { CustomersList } from './customers-list/customers-list';
import { UserGroups } from './user-groups/user-groups';

export const HomeRoutes: Routes = [
  {
    path: '',
    component: Home,
    children: [
      {
        path: '',
        redirectTo: 'customer-list',
        pathMatch: 'full',
      },
      {
        path: 'customer-list',
        component: CustomersList,
      },
      {
        path: 'user-group',
        component: UserGroups,
      },
    ],
  },
];

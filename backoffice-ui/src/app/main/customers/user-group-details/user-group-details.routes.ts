import { Routes } from '@angular/router';
import { UserGroupDetails } from './user-group-details';

export const userGroupDetailsRoutes: Routes = [
  {
    path: '',
    component: UserGroupDetails,
    children: [
      { path: '', redirectTo: 'view', pathMatch: 'full' },
      { path: 'view', loadComponent: () => import('./view/view').then((m) => m.View) },
      {
        path: 'assign-customer',
        loadComponent: () =>
          import('./customers-group-assigning/customers-group-assigning').then(
            (m) => m.CustomersGroupAssigning,
          ),
      },
    ],
  },
];

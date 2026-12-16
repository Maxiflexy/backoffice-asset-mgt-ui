import { Routes } from '@angular/router';
import { UsersAndRoles } from './users-and-roles';

export const UsersAndRolesRoutes: Routes = [
  {
    path: '',
    component: UsersAndRoles,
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
        path: 'role-details',
        loadChildren: () =>
          import('./role-details/role-details.routes').then((m) => m.roleDetailsRoutes),
      },
      {
        path: 'user-details',
        loadComponent: () => import('./user-details/user-details').then((m) => m.UserDetails),
      },
      {
        path: '**',
        redirectTo: 'home',
        pathMatch: 'full',
      },
    ],
  },
];

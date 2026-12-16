import { Routes } from '@angular/router';

export const BannersRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./home/banners-list/banners-list').then((m) => m.BannersList),
  },
  {
    path: 'create',
    loadComponent: () => import('./create/create').then((m) => m.CreateBanner),
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./create/create').then((m) => m.CreateBanner),
  },
  {
    path: ':id',
    loadComponent: () => import('./details/details').then((m) => m.BannerDetails),
  },
];

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { SecurityService } from '../../../shared/services/security.service';
import { PERMISSIONS } from '../../../core/constants/permissions.constant';

interface MenuItem {
  title: string;
  subtitle: string;
  routText: string;
  route: string;
  show: boolean;
}

@Component({
  selector: 'app-home',
  imports: [CommonModule, MatIconModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly router = inject(Router);
  private readonly securityService = inject(SecurityService);

  menu: MenuItem[] = [
    {
      title: 'Support Settings',
      subtitle: 'View and update support and contact settings',
      routText: 'Go to support settings',
      route: 'support',
      show: true,
    },

    {
      title: 'Fee Configuration',
      subtitle: 'View and update transaction charges for different products',
      routText: 'Go to fee configuration',
      route: 'charges',
      show: this.securityService.hasAtLeastOnePermission([
        PERMISSIONS.MANAGE_CHARGES,
        PERMISSIONS.VIEW_CHARGES,
      ]),
    },

    {
      title: 'Limits Configuration',
      subtitle: 'View and configure funding, disbursement, and portfolio value limits.',
      routText: 'Go to limits configuration',
      route: 'limit-config',
      show: true,
    },

    {
      title: 'Banner Management',
      subtitle: 'Create, view and manage banners',
      routText: 'Go to banner management',
      route: 'banners',
      show: true,
    },
  ];

  proceed(route: string) {
    this.router.navigateByUrl('/app/settings/' + route);
  }
}

import { Component, effect, inject, OnInit, Input } from '@angular/core';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'ngx-avatars';
import { ThemeService } from '../../services/theme.service';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { AuthenticationService } from '../../../core/services/authentication.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationModal } from '../confirmation-modal/confirmation-modal';
import { SecurityService } from '../../services/security.service';
import { PERMISSIONS } from '../../../core/constants/permissions.constant';
import { firstValueFrom } from 'rxjs';

export interface MenuItem {
  icon?: string;
  name: string;
  route: string;
  enabled: boolean;
  activeIcon?: string;
  active?: boolean;
  show?: boolean;
  subMenu?: MenuItem[];
}

export interface FeatureItem {
  id?: any;
  title: string;
  subtitle?: string;
  route?: string;
  icon: string;
  backgroundColor?: string;
  enabled: boolean;
  show: boolean;
}

export interface SettingItem {
  icon?: string;
  title: string;
  subtitle?: string;
  route?: string;
  enabled: boolean;
  show: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatListModule,
    MatIconModule,
    MatTooltipModule,
    AvatarModule,
    MatSlideToggleModule,
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class SidebarComponent implements OnInit {
  @Input() isCollapsed = false;
  clientLogo!: SafeUrl;
  client: string = 'blackcod';

  currentIcons: { [key: string]: string } = {};
  menuItems: MenuItem[] = [];
  userFullName: string;
  userName: string;

  private readonly dialog = inject(MatDialog);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly iconRegistry = inject(MatIconRegistry);
  private readonly themeService = inject(ThemeService);
  private readonly authService = inject(AuthenticationService);
  private readonly securityService = inject(SecurityService);
  private readonly router = inject(Router);

  readonly activeTheme = this.themeService.activeTheme;
  modeChecked!: boolean;

  constructor() {
    effect(() => {
      this.modeChecked = this.activeTheme() === 'light';
      const logo = this.activeTheme() === 'light' ? 'blackcod-dark' : 'blackcod';
      this.clientLogo = this.sanitizer.bypassSecurityTrustUrl(`assets/icons/${logo}-logo.svg`);
    });

    this.menuItems = [
      {
        name: 'Dashboard',
        route: 'dashboard',
        icon: 'assets/icons/navigation/dashboard.svg',
        enabled: true,
        show: true,
      },
      {
        name: 'Onboarding & KYC',
        route: 'onboarding-kyc',
        icon: 'assets/icons/navigation/onboarding-kyc.svg',
        enabled: true,
        show: this.securityService.hasAtLeastOnePermission([PERMISSIONS.VIEW_CUSTOMER_KYC]),
      },
      {
        name: 'Transactions',
        route: 'transactions',
        icon: 'assets/icons/navigation/transactions.svg',
        enabled: true,
        show: true,
      },
      {
        name: 'Products',
        route: 'products',
        icon: 'assets/icons/navigation/products.svg',
        enabled: true,
        show: this.securityService.hasAtLeastOnePermission([
          PERMISSIONS.MANAGE_PRODUCTS,
          PERMISSIONS.VIEW_PRODUCTS,
        ]),
      },
      {
        name: 'Customers',
        route: 'customers',
        icon: 'assets/icons/navigation/customers.svg',
        enabled: true,
        show: this.securityService.hasAtLeastOnePermission([
          PERMISSIONS.MANAGE_CUSTOMER,
          PERMISSIONS.VIEW_CUSTOMER,
        ]),
      },
      {
        name: 'Analytics',
        route: 'analytics',
        icon: 'assets/icons/navigation/analytics.svg',
        enabled: true,
        show: true,
      },

      {
        name: 'Disbursement',
        route: 'disbursement',
        icon: 'assets/icons/navigation/disbursement.svg',
        enabled: true,
        show: true,
      },

      {
        name: 'Users & Roles',
        route: 'users-and-roles',
        icon: 'assets/icons/navigation/users-and-roles.svg',
        enabled: true,
        show: this.securityService.hasAtLeastOnePermission([
          PERMISSIONS.MANAGE_BACKOFFICE_USER,
          PERMISSIONS.MANAGE_ROLE,
          PERMISSIONS.VIEW_ROLE,
          PERMISSIONS.VIEW_BACKOFFICE_USER,
        ]),
      },

      {
        name: 'Request Approval',
        route: 'request-approvals',
        icon: 'assets/icons/navigation/request-approvals.svg',
        enabled: true,
        show: this.securityService.hasAtLeastOnePermission([
          PERMISSIONS.MANAGE_APPROVAL_REQUEST,
          PERMISSIONS.VIEW_APPROVAL_REQUEST,
        ]),
      },
      {
        name: 'Push Notifications',
        route: 'notifications',
        icon: 'assets/icons/navigation/notifications.svg',
        enabled: true,
        show: true,
      },

      {
        name: 'Referrals',
        route: 'referrals',
        icon: 'assets/icons/navigation/referrals.svg',
        enabled: true,
        show: true,
      },
      {
        name: 'FAQS',
        route: 'faqs',
        icon: 'assets/icons/navigation/faqs.svg',
        enabled: true,
        show: this.securityService.hasAtLeastOnePermission([
          PERMISSIONS.MANAGE_FAQ,
          PERMISSIONS.VIEW_FAQ,
        ]),
      },
      {
        name: 'Profile',
        route: 'profile',
        icon: 'assets/icons/navigation/profile.svg',
        enabled: true,
        show: true,
      },
      {
        name: 'Audit Trail',
        route: 'audit-trail',
        icon: 'assets/icons/navigation/audit-trail.svg',
        enabled: true,
        show: this.securityService.hasAtLeastOnePermission([
          PERMISSIONS.MANAGE_AUDIT_LOG,
          PERMISSIONS.VIEW_AUDIT_LOG,
        ]),
      },
      {
        name: 'Settings',
        route: 'settings',
        icon: 'assets/icons/navigation/settings.svg',
        enabled: true,
        show: true,
      },
    ];

    const logoUrl = 'assets/icons/logo.svg';
    this.clientLogo = this.sanitizer.bypassSecurityTrustUrl(logoUrl);

    this.menuItems.forEach((item) => {
      this.iconRegistry.addSvgIcon(
        item.route as string,
        this.sanitizer.bypassSecurityTrustResourceUrl(item.icon as string),
      );
    });

    this.iconRegistry.addSvgIcon(
      'logout',
      this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/logout.svg'),
    );

    this.iconRegistry.addSvgIcon(
      'theme',
      this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/navigation/theme.svg'),
    );
    this.userFullName = 'Malik Azeez';
    this.userName = 'big-meek';
  }

  toggleMode(event: any) {
    if (event.checked) {
      this.themeService.setTheme('dark');
    } else {
      this.themeService.setTheme('light');
    }
  }

  openLogoutConfirmationDialog() {
    this.dialog.open(ConfirmationModal, {
      width: '90%',
      maxWidth: '350px',
      data: {
        title: 'Confirm Logout',
        description: 'Are you sure you want to log out?',
        confirmBtnText: 'Yes',
        cancelBtnText: 'No',
        callback: async () => {
          this.dialog.closeAll();
          try {
            await firstValueFrom(this.authService.logout());
          } catch {
            // proceed with local logout regardless
          } finally {
            this.authService.clearSession();
            this.router
              .navigate(['/login'])
              .then((navigated) => console.log('[logout] navigate(/login) resolved:', navigated))
              .catch((err) => console.error('[logout] navigate(/login) rejected:', err));
          }
        },
      },
    });
  }

  logout() {
    this.openLogoutConfirmationDialog();
  }

  ngOnInit() {}
}

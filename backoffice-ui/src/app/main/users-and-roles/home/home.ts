import { Component, inject } from '@angular/core';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { ITab, TabWizardComponent } from '../../../shared/components/tab-wizard/tab-wizard';
import { Router, RouterOutlet } from '@angular/router';
import { InviteUser } from '../components/invite-user/invite-user';
import { MatDialog } from '@angular/material/dialog';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { SecurityService } from '../../../shared/services/security.service';
import { PERMISSIONS } from '../../../core/constants/permissions.constant';
import { FeatureDisplayDirective } from '../../../shared/directives/feature-display.directive';

@Component({
  selector: 'app-home',
  imports: [
    CustomButtonComponent,
    TabWizardComponent,
    RouterOutlet,
    MatSlideToggle,
    FeatureDisplayDirective,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly securityService = inject(SecurityService);

  readonly permissions = PERMISSIONS;

  tabs: ITab[] = [
    {
      name: 'Users',
      route: 'users',
      show: this.securityService.hasAtLeastOnePermission([
        PERMISSIONS.VIEW_BACKOFFICE_USER,
        PERMISSIONS.MANAGE_BACKOFFICE_USER,
      ]),
    },
    {
      name: 'Roles',
      route: 'roles',
      show: this.securityService.hasAtLeastOnePermission([
        PERMISSIONS.VIEW_ROLE,
        PERMISSIONS.MANAGE_ROLE,
      ]),
    },
  ];

  get activeSegment(): string {
    const segments = this.router.url.split('/').filter(Boolean); // remove empty
    return segments[segments.length - 1] || ''; // get last segment
  }

  inviteUser(): void {
    this.dialog.open(InviteUser, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
    });
  }

  createRole() {
    this.router.navigate(['/app/users-and-roles/role-details/create']);
  }
}

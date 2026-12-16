import { Component, inject } from '@angular/core';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { ITab, TabWizardComponent } from '../../../shared/components/tab-wizard/tab-wizard';
import { RouterOutlet } from '@angular/router';
import { CreateUserGroup } from '../components/create-user-group/create-user-group';
import { MatDialog } from '@angular/material/dialog';
import { FeatureDisplayDirective } from '../../../shared/directives/feature-display.directive';
import { PERMISSIONS } from '../../../core/constants/permissions.constant';
import { SecurityService } from '../../../shared/services/security.service';

@Component({
  selector: 'app-home',
  imports: [CustomButtonComponent, TabWizardComponent, RouterOutlet, FeatureDisplayDirective],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly dialog = inject(MatDialog);
  private readonly securityService = inject(SecurityService);

  readonly permissions = PERMISSIONS;

  tabs: ITab[] = [
    {
      name: 'Customers',
      route: 'customer-list',
      show: this.securityService.hasAtLeastOnePermission([
        PERMISSIONS.VIEW_CUSTOMER,
        PERMISSIONS.MANAGE_CUSTOMER,
      ]),
    },
    {
      name: 'User Groups',
      route: 'user-group',
      show: this.securityService.hasAtLeastOnePermission([PERMISSIONS.VIEW_USER_GROUP]),
    },
  ];

  createUserGroup() {
    this.dialog.open(CreateUserGroup, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
    });
  }
}

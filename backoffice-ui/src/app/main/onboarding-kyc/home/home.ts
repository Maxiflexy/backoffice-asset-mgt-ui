import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ITab, TabWizardComponent } from '../../../shared/components/tab-wizard/tab-wizard';
import { SecurityService } from '../../../shared/services/security.service';
import { PERMISSIONS } from '../../../core/constants/permissions.constant';

@Component({
  selector: 'app-home',
  imports: [TabWizardComponent, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly securityService = inject(SecurityService);

  tabs: ITab[] = [
    {
      name: 'Onboarding',
      route: 'onboarding',
      show: true,
    },
    {
      name: 'KYC Verification',
      route: 'kyc-verification',
      show: this.securityService.hasAtLeastOnePermission([PERMISSIONS.VIEW_CUSTOMER_KYC]),
    },
    {
      name: 'Update Requests',
      route: 'update-requests',
      show: true,
    },
  ];
}

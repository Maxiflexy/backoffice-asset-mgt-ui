import { Component, inject } from '@angular/core';
import { AvatarModule } from 'ngx-avatars';
import { MatDialog } from '@angular/material/dialog';
import { CustomerDetailsTabs } from './customer-details-tabs/customer-details-tabs';
import { MatIconModule } from '@angular/material/icon';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { ViewDelineReason } from './components/view-deline-reason/view-deline-reason';
import { DeclineARequest } from '../components/decline-a-request/decline-a-request';

@Component({
  selector: 'app-customer-details',
  imports: [
    CustomBackButtonComponent,
    CustomButtonComponent,
    AvatarModule,
    CustomerDetailsTabs,
    MatIconModule,
  ],
  templateUrl: './customer-kyc-details.html',
  styleUrl: './customer-kyc-details.scss',
})
export class CustomerKycDetails {
  private readonly dialog = inject(MatDialog);

  openSuccessDialog(title: string, description: string) {
    this.dialog.open(SuccessModal, {
      data: {
        title,
        description,
        icon: 'check-gold',
        btnText: 'Okay, got it',
        callback: () => {
          this.dialog.closeAll();
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });
  }

  viewDeclineReason() {
    this.dialog.open(ViewDelineReason, {
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      autoFocus: false,
    });
  }

  approveKYC() {
    this.openSuccessDialog(
      'Customer KYC approved',
      'You have successfully approved this customer KYC.',
    );
  }

  decline() {
    this.openDeclineDialog();
  }

  openDeclineDialog() {
    this.dialog.open(DeclineARequest, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });
  }
}

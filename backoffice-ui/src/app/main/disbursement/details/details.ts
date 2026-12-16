import { Component, inject } from '@angular/core';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { MatDialog } from '@angular/material/dialog';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { SNACKBAR_ICON } from '../../../core/constants/snackbar.constant';
import { DeclineARequest } from '../components/decline-a-request/decline-a-request';

@Component({
  selector: 'app-details',
  imports: [CustomButtonComponent, CustomBackButtonComponent],
  templateUrl: './details.html',
  styleUrl: './details.scss',
})
export class Details {
  private readonly dialog = inject(MatDialog);

  decline() {
    this.openDeclineDialog();
  }
  approve() {
    this.openSuccessDialog();
  }

  openDeclineDialog(id?: string) {
    const dialogRef = this.dialog.open(DeclineARequest, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: { id: id ?? '' },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === 'success') {
      }
    });
  }

  openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent',
        description: `You have successfully sent a request to approve this disbursement.`,
        icon: SNACKBAR_ICON.MESSAGE,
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
}

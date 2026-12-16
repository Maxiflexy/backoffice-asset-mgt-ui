import { Component, effect, inject } from '@angular/core';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import { DeclineARequest } from '../decline-a-request/decline-a-request';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { signal } from '@angular/core';
import { MomentDatePipe } from '../../../../shared/pipes/moment-date.pipe';
import { CommonModule } from '@angular/common';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { CustomModalComponent } from '../../../../shared/components/custom-modal/custom-modal';
import {
  DisbursementResponse,
  ITreatDisbursement,
} from '../../../../core/models/class/disbursement.model';
import { DisbursementStore } from '../../../../store/disbursement/disbursement.store';

@Component({
  selector: 'app-disbursement-details',
  imports: [CustomModalComponent, CustomButtonComponent, CommonModule, MomentDatePipe],
  templateUrl: './disbursement-details.html',
  styleUrl: './disbursement-details.scss',
})
export class DisbursementDetails {
  private readonly dialog = inject(MatDialog);
  readonly disbursementStore = inject(DisbursementStore);
  private readonly dialogData = inject<{ disbursement: DisbursementResponse }>(MAT_DIALOG_DATA);

  disbursement: DisbursementResponse;
  request = signal<ITreatDisbursement | null>(null);

  constructor() {
    this.disbursement = this.dialogData.disbursement;

    effect(() => {
      if (this.disbursementStore.toggleSuccess()) {
        this.openSuccessDialog();
        this.disbursementStore.reset();
      }
    });
  }

  decline() {
    this.dialog.open(DeclineARequest, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: { disbursement: this.disbursement },
    });
  }

  approve() {
    this.request.set({
      disbursementRequestId: this.disbursement.disbursementRequestId,
      customerFullName: this.disbursement.customerFullName,
      amount: this.disbursement.amount,
      currency: this.disbursement.currency,
      disbursementApproved: true,
    });
    this.disbursementStore.treatDisbursement(this.request()!);
  }

  openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent for approval',
        description:
          'You have successfully treated this disbursement request, waiting admin approval.',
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

import { Component, effect, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import {
  CustomerBankInfo,
  ITreatBankInfo,
} from '../../../../../../core/models/class/customer-kyc.model';
import { CustomModalComponent } from '../../../../../../shared/components/custom-modal/custom-modal';
import { CustomButtonComponent } from '../../../../../../shared/components/custom-button/custom-button';
import { CommonModule } from '@angular/common';
import { MomentDatePipe } from '../../../../../../shared/pipes/moment-date.pipe';
import { CustomerStore } from '../../../../../../store/customer/customer.store';
import { SNACKBAR_ICON } from '../../../../../../core/constants/snackbar.constant';
import { SuccessModal } from '../../../../../../shared/components/success-modal/success-modal';
import { DeclineARequest } from '../decline-a-request/decline-a-request';

@Component({
  selector: 'app-bank-update-details',
  imports: [CustomModalComponent, CustomButtonComponent, CommonModule, MomentDatePipe],
  templateUrl: './bank-update-details.html',
  styleUrl: './bank-update-details.scss',
})
export class BankUpdateDetails {
  private readonly dialog = inject(MatDialog);
  readonly customerStore = inject(CustomerStore);
  private readonly dialogData = inject<{ bankInfo: CustomerBankInfo }>(MAT_DIALOG_DATA);

  bankInfo: CustomerBankInfo;
  request = signal<ITreatBankInfo>({
    customerUpdateRequestId: '',
    approved: false,
  });

  constructor() {
    this.bankInfo = this.dialogData.bankInfo;

    effect(() => {
      if (this.customerStore.toggleSuccess()) {
        this.openSuccessDialog();
        this.customerStore.reset();
      }
    });
  }

  decline() {
    this.dialog.open(DeclineARequest, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: { id: this.bankInfo.id },
    });
  }

  approve() {
    this.request.set({ customerUpdateRequestId: this.bankInfo.id, approved: true });
    this.customerStore.treatPendingBankInfo(this.request());
  }

  openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent for approval',
        description: 'You have successfully treat this update request, waiting admin approval.',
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

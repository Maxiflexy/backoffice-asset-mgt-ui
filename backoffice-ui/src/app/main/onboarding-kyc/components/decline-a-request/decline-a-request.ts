import { Component, effect, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogClose, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { FormControl, Validators, ɵInternalFormsSharedModule } from '@angular/forms';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { CustomerKYCStore } from '../../../../store/kyc/kyc.store';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import { KycRejectionCategories } from '../../../../core/models/class/customer-kyc.model';

@Component({
  selector: 'app-decline-a-request',
  imports: [
    MatIconModule,
    MatDialogClose,
    CustomInputComponent,
    CustomButtonComponent,
    ɵInternalFormsSharedModule,
  ],
  templateUrl: './decline-a-request.html',
  styleUrl: './decline-a-request.scss',
})
export class DeclineARequest {
  private readonly dialog = inject(MatDialog);
  private readonly dialogRef = inject(MatDialogRef<DeclineARequest>);
  private readonly dialogData = inject<{ id: string }>(MAT_DIALOG_DATA);
  readonly customerKYCStore = inject(CustomerKYCStore);

  readonly categoryOptions = KycRejectionCategories;

  reason = new FormControl('', Validators.required);
  selectedCategory = new FormControl('', Validators.required);

  constructor() {
    effect(() => {
      if (this.customerKYCStore.toggleSuccess()) {
        this.openSuccessDialog();
        this.customerKYCStore.reset();
      }
    });
  }

  openSuccessDialog() {
    this.dialogRef.close('success');
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent for approval',
        description: `You have successfully sent a decline request and it’s awaiting approval.`,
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

  declineRequest() {
    const request = {
      kycApproved: false,
      comment: this.reason.value!,
      rejectionCategory: this.selectedCategory.value!,
    };

    this.customerKYCStore.treatCustomerKyc({
      request,
      id: this.dialogData.id,
    });
  }
}

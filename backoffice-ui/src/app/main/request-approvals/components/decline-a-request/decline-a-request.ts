import { Component, effect, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogClose, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { RequestApprovalStore } from '../../../../store/request-approval/request-approval.store';
import { FormControl, Validators, ɵInternalFormsSharedModule } from '@angular/forms';
import { Router } from '@angular/router';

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
  private router = inject(Router);

  requestApprovalStore = inject(RequestApprovalStore);

  reason = new FormControl('', Validators.required);

  constructor() {
    effect(() => {
      if (this.requestApprovalStore.decliningSuccess()) {
        this.openSuccessDialog();
        this.requestApprovalStore.reset();
        this.requestApprovalStore.getApprovalRequestById(this.dialogData.id);
      }
    });
  }

  declineRequest() {
    this.requestApprovalStore.declineApprovalRequest({
      id: this.dialogData.id,
      comment: this.reason.value!,
    });
  }

  openSuccessDialog() {
    this.dialogRef.close('success');
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request declined',
        description: `You have successfully declined a request.`,
        icon: 'check-gold',
        btnText: 'Okay, got it',
        callback: () => {
          this.dialog.closeAll();
          this.router.navigate(['/app/request-approvals/home/declined']);
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });
  }
}

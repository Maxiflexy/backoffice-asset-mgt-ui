import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogClose } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { FormControl, Validators } from '@angular/forms';
import { DisbursementStore } from '../../../../store/disbursement/disbursement.store';
import { DisbursementResponse } from '../../../../core/models/class/disbursement.model';

@Component({
  selector: 'app-decline-a-request',
  imports: [MatIconModule, MatDialogClose, CustomInputComponent, CustomButtonComponent],
  templateUrl: './decline-a-request.html',
  styleUrl: './decline-a-request.scss',
})
export class DeclineARequest {
  private readonly dialogData = inject<{ disbursement: DisbursementResponse }>(MAT_DIALOG_DATA);
  readonly disbursementStore = inject(DisbursementStore);

  reason = new FormControl('', Validators.required);

  declineRequest() {
    const request = {
      disbursementRequestId: this.dialogData.disbursement.disbursementRequestId,
      customerFullName: this.dialogData.disbursement.customerFullName,
      amount: this.dialogData.disbursement.amount,
      currency: this.dialogData.disbursement.currency,
      disbursementApproved: false,
      comment: this.reason.value!,
    };

    this.disbursementStore.treatDisbursement(request);
  }
}

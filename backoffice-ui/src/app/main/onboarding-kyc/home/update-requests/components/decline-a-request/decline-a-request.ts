import { Component, effect, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogClose, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { FormControl, Validators, ɵInternalFormsSharedModule } from '@angular/forms';
import { CustomInputComponent } from '../../../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../../../shared/components/custom-button/custom-button';
import { CustomerStore } from '../../../../../../store/customer/customer.store';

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
  private readonly dialogData = inject<{ id: string }>(MAT_DIALOG_DATA);
  readonly customerStore = inject(CustomerStore);

  reason = new FormControl('', Validators.required);

  declineRequest() {
    const request = {
      approved: false,
      comment: this.reason.value!,
      customerUpdateRequestId: this.dialogData.id,
    };

    this.customerStore.treatPendingBankInfo(request);
  }
}

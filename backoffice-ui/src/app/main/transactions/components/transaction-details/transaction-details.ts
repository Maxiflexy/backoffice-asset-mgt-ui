import { Component, inject } from '@angular/core';
import { CustomModalComponent } from '../../../../shared/components/custom-modal/custom-modal';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { MAT_DIALOG_DATA, MatDialogClose, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import {
  TransactionResponse,
  TransactionStatus,
} from '../../../../core/models/class/transaction.model';
import { MomentDatePipe } from '../../../../shared/pipes/moment-date.pipe';
import { RemoveUnderscorePipe } from '../../../../shared/pipes/remove-underscore.pipe';

@Component({
  selector: 'app-transaction-details',
  imports: [
    CustomModalComponent,
    CustomButtonComponent,
    MatDialogClose,
    CommonModule,
    MomentDatePipe,
    RemoveUnderscorePipe,
  ],
  templateUrl: './transaction-details.html',
  styleUrl: './transaction-details.scss',
})
export class TransactionDetails {
  private readonly dialogRef = inject(MatDialogRef);
  private readonly dialogData = inject<{ transaction: TransactionResponse }>(MAT_DIALOG_DATA);

  transaction: TransactionResponse;
  transactionStatus = TransactionStatus;

  constructor() {
    this.transaction = this.dialogData.transaction;
  }

  close() {
    this.dialogRef.close();
  }
}

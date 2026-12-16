import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogClose, MatDialogRef } from '@angular/material/dialog';
import { ChargesResponse } from '../../../../../core/models/class/charges.model';
import { CreateCharges } from '../create-charges/create-charges';
import { CustomModalComponent } from '../../../../../shared/components/custom-modal/custom-modal';
import { CustomButtonComponent } from '../../../../../shared/components/custom-button/custom-button';
import { CommonModule } from '@angular/common';
import { RemoveUnderscorePipe } from '../../../../../shared/pipes/remove-underscore.pipe';

@Component({
  selector: 'app-charges-details',
  imports: [
    CustomModalComponent,
    CustomButtonComponent,
    MatDialogClose,
    CommonModule,
    RemoveUnderscorePipe,
  ],
  templateUrl: './charges-details.html',
  styleUrl: './charges-details.scss',
})
export class ChargesDetails {
  private readonly dialog = inject(MatDialog);
  private readonly matDialogRef = inject(MatDialogRef<ChargesDetails>);
  private readonly dialogData = inject<{ charge: ChargesResponse }>(MAT_DIALOG_DATA);
  charge!: ChargesResponse;

  constructor() {
    this.charge = this.dialogData.charge;
  }

  editCharge() {
    this.matDialogRef.close();
    this.dialog.open(CreateCharges, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      autoFocus: false,
      data: {
        charge: this.charge,
      },
    });
  }
}

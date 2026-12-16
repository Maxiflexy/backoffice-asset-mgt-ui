import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogClose } from '@angular/material/dialog';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { CustomModalComponent } from '../../../../shared/components/custom-modal/custom-modal';
import { MomentDatePipe } from '../../../../shared/pipes/moment-date.pipe';
import { ReferralResponse } from '../../../../core/models/class/referral.model';

@Component({
  selector: 'app-referral-details',
  imports: [CustomButtonComponent, CustomModalComponent, CommonModule, MatDialogClose, MomentDatePipe],
  templateUrl: './referral-details.html',
  styleUrl: './referral-details.scss',
})
export class ReferralDetails {
  readonly referral = inject<{ referral: ReferralResponse }>(MAT_DIALOG_DATA).referral;
}

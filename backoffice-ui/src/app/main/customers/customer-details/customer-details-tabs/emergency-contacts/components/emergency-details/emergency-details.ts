import { Component, inject } from '@angular/core';
import { CustomButtonComponent } from '../../../../../../../shared/components/custom-button/custom-button';
import { CustomModalComponent } from '../../../../../../../shared/components/custom-modal/custom-modal';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogClose } from '@angular/material/dialog';
import { CustomerEmergencyContact } from '../../../../../../../core/models/class/customer-investment.model';

@Component({
  selector: 'app-emergency-details',
  imports: [CustomButtonComponent, CustomModalComponent, CommonModule, MatDialogClose],
  templateUrl: './emergency-details.html',
  styleUrl: './emergency-details.scss',
})
export class EmergencyDetails {
  readonly contact = inject<{ contact: CustomerEmergencyContact }>(MAT_DIALOG_DATA).contact;
}

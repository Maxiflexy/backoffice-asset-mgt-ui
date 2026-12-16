import { Component, inject } from '@angular/core';
import { CustomButtonComponent } from '../../../../../../../shared/components/custom-button/custom-button';
import { CustomModalComponent } from '../../../../../../../shared/components/custom-modal/custom-modal';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogClose } from '@angular/material/dialog';
import { CustomerInvestment } from '../../../../../../../core/models/class/customer-investment.model';

@Component({
  selector: 'app-portfolio-details',
  imports: [CustomButtonComponent, CustomModalComponent, CommonModule, MatDialogClose],
  templateUrl: './portfolio-details.html',
  styleUrl: './portfolio-details.scss',
})
export class PortfolioDetails {
  readonly investment = inject<{ investment: CustomerInvestment }>(MAT_DIALOG_DATA).investment;
}

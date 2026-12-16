import { Component, inject } from '@angular/core';
import { CustomModalComponent } from '../../../../shared/components/custom-modal/custom-modal';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogClose, MatDialogRef } from '@angular/material/dialog';
import { CreateFaq } from '../create-faq/create-faq';
import { FAQResponse } from '../../../../core/models/class/faq.model';
import { FeatureDisplayDirective } from '../../../../shared/directives/feature-display.directive';
import { PERMISSIONS } from '../../../../core/constants/permissions.constant';

@Component({
  selector: 'app-faq-details',
  imports: [CustomModalComponent, CustomButtonComponent, MatDialogClose, FeatureDisplayDirective],
  templateUrl: './faq-details.html',
  styleUrl: './faq-details.scss',
})
export class FaqDetails {
  private readonly dialog = inject(MatDialog);
  private readonly matDialogRef = inject(MatDialogRef<FaqDetails>);
  private readonly dialogData = inject<{ faq: FAQResponse }>(MAT_DIALOG_DATA);
  faq!: FAQResponse;

  readonly permissions = PERMISSIONS;

  constructor() {
    this.faq = this.dialogData.faq;
  }

  editFaq() {
    this.matDialogRef.close();
    this.dialog.open(CreateFaq, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      autoFocus: false,
      data: {
        faq: this.faq,
      },
    });
  }
}

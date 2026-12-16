import { Component, inject, Signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SuccessModal } from '../success-modal/success-modal';
import { DomSanitizer } from '@angular/platform-browser';
import { MatIcon, MatIconRegistry } from '@angular/material/icon';
import { CustomButtonComponent } from '../custom-button/custom-button';
import { DataService } from '../../services/data.service';

type SuccessModalData = {
  title: string;
  description: string;
  btnText: string;
  callback: () => void;
};

@Component({
  selector: 'app-confirmation-modal',
  imports: [MatIcon, CustomButtonComponent],
  templateUrl: './confirmation-modal.html',
  styleUrl: './confirmation-modal.scss',
})
export class ConfirmationModal {
  title!: string;
  description!: string;
  cancelBtnText!: string;
  confirmBtnText!: string;
  callback!: () => void;

  public data = inject<ConfirmationModal>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<SuccessModal>);

  private readonly sanitizer = inject(DomSanitizer);
  private readonly iconRegistry = inject(MatIconRegistry);
  public readonly dataService = inject(DataService);

  constructor() {
    this.registerIcons();
    this.onDialogInit();
  }

  onDialogInit() {
    this.title = this.data.title || '';
    this.description = this.data.description || '';
    this.cancelBtnText = this.data.cancelBtnText || '';
    this.confirmBtnText = this.data.confirmBtnText || '';
    this.callback = this.data.callback;
  }

  confirm() {
    this.callback();
  }

  private registerIcons() {
    this.iconRegistry.addSvgIcon(
      'warning',
      this.sanitizer.bypassSecurityTrustResourceUrl(`assets/icons/warning.svg`),
    );
  }

  onClose() {
    this.dialogRef.close();
  }
}

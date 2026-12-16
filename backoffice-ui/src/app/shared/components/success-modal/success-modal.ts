import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIcon, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { CustomButtonComponent } from '../custom-button/custom-button';

type SuccessModalData = {
  title: string;
  description: string;
  icon: string;
  btnText: string;
  callback: () => void;
};

@Component({
  selector: 'app-success-modal',
  imports: [MatIcon, CustomButtonComponent],
  templateUrl: './success-modal.html',
  styleUrl: './success-modal.scss',
})
export class SuccessModal {
  readonly icons = ['lock', 'check-gold', 'message-gold'];
  title!: string;
  description!: string;
  btnText!: string;
  callback!: () => void;
  icon!: string;

  public data = inject<SuccessModalData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<SuccessModal>);

  private readonly sanitizer = inject(DomSanitizer);
  private readonly iconRegistry = inject(MatIconRegistry);

  constructor() {
    this.registerIcons();
    this.onDialogInit();
  }

  onDialogInit() {
    this.title = this.data.title || '';
    this.description = this.data.description || '';
    this.btnText = this.data.btnText || '';
    this.callback = this.data.callback;
    this.icon = this.data.icon || '';
  }

  confirm() {
    this.callback();
  }

  private registerIcons() {
    this.icons.forEach((icon) => {
      this.iconRegistry.addSvgIcon(
        icon,
        this.sanitizer.bypassSecurityTrustResourceUrl(`assets/icons/${icon}.svg`),
      );
    });
  }

  onClose() {
    this.dialogRef.close();
  }
}

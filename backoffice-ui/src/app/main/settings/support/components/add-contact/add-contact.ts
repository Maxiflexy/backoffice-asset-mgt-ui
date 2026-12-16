import { Component, effect, inject } from '@angular/core';
import { CustomModalComponent } from '../../../../../shared/components/custom-modal/custom-modal';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomInputComponent } from '../../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../../shared/components/custom-button/custom-button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogClose, MatDialogRef } from '@angular/material/dialog';
import { BaseFormComponent } from '../../../../../shared/components/base-form/base-form';
import { SuccessModal } from '../../../../../shared/components/success-modal/success-modal';
import {
  SupportContact,
  UpdateSupportContact,
} from '../../../../../core/models/class/support-settings.model';
import { SupportSettingsStore } from '../../../../../store/support-settings/support-settings.store';

@Component({
  selector: 'app-add-contact',
  imports: [
    CustomModalComponent,
    CommonModule,
    ReactiveFormsModule,
    CustomInputComponent,
    CustomButtonComponent,
    MatDialogClose,
  ],
  templateUrl: './add-contact.html',
  styleUrl: './add-contact.scss',
})
export class AddContact extends BaseFormComponent {
  private readonly dialogRef = inject(MatDialogRef<AddContact>);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  private readonly dialogData = inject<{ contact?: SupportContact } | null>(MAT_DIALOG_DATA, {
    optional: true,
  });
  public readonly supportSettingsStore = inject(SupportSettingsStore);

  private readonly contact = this.dialogData?.contact;

  constructor() {
    super();

    this.buildForm();

    effect(() => {
      if (this.supportSettingsStore.contactUpdateSuccess()) {
        this.openSuccessDialog();
        this.supportSettingsStore.reset();
      }
    });
  }

  proceed() {
    if (this.form.invalid || this.supportSettingsStore.savingContact()) {
      return;
    }

    const request: UpdateSupportContact = {
      phoneNumber: this.form.value.phoneNumber,
      emailAddress: this.form.value.email,
    };

    this.supportSettingsStore.updateContact(request);
  }

  buildForm() {
    this.form = this.fb.group({
      phoneNumber: [this.contact?.phoneNumber ?? '', Validators.required],
      email: [this.contact?.emailAddress ?? '', Validators.required],
    });
  }

  openSuccessDialog() {
    this.dialogRef.close();
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent',
        description: `You have successfully sent a request to update support contacts. `,
        icon: 'message-gold',
        btnText: 'Okay, got it',
        callback: () => {
          this.dialog.closeAll();
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });
  }
}

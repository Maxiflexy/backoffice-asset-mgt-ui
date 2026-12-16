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
  SupportSocialLinks,
  UpdateSupportSocialLinks,
} from '../../../../../core/models/class/support-settings.model';
import { SupportSettingsStore } from '../../../../../store/support-settings/support-settings.store';
import { CustomValidator } from '../../../../../shared/ui-elements/validators/custom-validator';

@Component({
  selector: 'app-add-social-link',
  imports: [
    CustomModalComponent,
    CommonModule,
    ReactiveFormsModule,
    CustomInputComponent,
    CustomButtonComponent,
    MatDialogClose,
  ],
  templateUrl: './add-social-link.html',
  styleUrl: './add-social-link.scss',
})
export class AddSocialLink extends BaseFormComponent {
  private readonly dialogRef = inject(MatDialogRef<AddSocialLink>);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  private readonly dialogData = inject<{ socialLinks?: SupportSocialLinks } | null>(
    MAT_DIALOG_DATA,
    { optional: true },
  );
  public readonly supportSettingsStore = inject(SupportSettingsStore);

  private readonly socialLinks = this.dialogData?.socialLinks;

  constructor() {
    super();

    this.buildForm();

    effect(() => {
      if (this.supportSettingsStore.socialLinksUpdateSuccess()) {
        this.openSuccessDialog();
        this.supportSettingsStore.reset();
      }
    });
  }

  proceed() {
    if (this.form.invalid || this.supportSettingsStore.savingSocialLinks()) {
      return;
    }

    const request: UpdateSupportSocialLinks = {
      twitter: this.form.value.twitter?.trim() ?? '',
      linkedin: this.form.value.linkedin?.trim() ?? '',
      facebook: this.form.value.facebook?.trim() ?? '',
      instagram: this.form.value.instagram?.trim() ?? '',
      whatsapp: this.form.value.whatsapp?.trim() ?? '',
    };

    this.supportSettingsStore.updateSocialLinks(request);
  }

  buildForm() {
    const linkValidators = (platform: 'twitter' | 'linkedin' | 'facebook' | 'instagram') => [
      Validators.required,
      Validators.maxLength(200),
      CustomValidator.socialLinkValidator(platform),
    ];

    this.form = this.fb.group({
      twitter: [this.socialLinks?.twitter ?? '', linkValidators('twitter')],
      linkedin: [this.socialLinks?.linkedin ?? '', linkValidators('linkedin')],
      whatsapp: [
        this.socialLinks?.whatsapp ?? '',
        [Validators.required, CustomValidator.socialLinkValidator('whatsapp')],
      ],
      instagram: [this.socialLinks?.instagram ?? '', linkValidators('instagram')],
      facebook: [this.socialLinks?.facebook ?? '', linkValidators('facebook')],
    });
  }

  openSuccessDialog() {
    this.dialogRef.close();
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent',
        description: `You have successfully sent a request to update social links. `,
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

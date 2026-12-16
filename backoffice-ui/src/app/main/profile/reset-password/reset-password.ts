import { Component, effect, inject } from '@angular/core';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { CustomInputComponent } from '../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { CommonModule } from '@angular/common';
import { BaseFormComponent } from '../../../shared/components/base-form/base-form';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CustomValidator } from '../../../shared/ui-elements/validators/custom-validator';
import { UserStore } from '../../../store/user/user.store';
import { MatDialog } from '@angular/material/dialog';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { SNACKBAR_ICON } from '../../../core/constants/snackbar.constant';
import { IChangePassword } from '../../../core/models/class/User-and-role.model';

@Component({
  selector: 'app-reset-password',
  imports: [
    CustomBackButtonComponent,
    CustomInputComponent,
    CustomButtonComponent,
    CommonModule,
    ReactiveFormsModule,
  ],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss',
})
export class ResetPassword extends BaseFormComponent {
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);
  public readonly userStore = inject(UserStore);

  constructor() {
    super();

    effect(() => {
      if (this.userStore.success()) {
        this.openSuccessDialog();
        this.userStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.initiateForm();
  }

  initiateForm() {
    this.form = this.fb.group({
      oldPassword: ['', Validators.required],
      password: [
        '',
        Validators.compose([
          Validators.required,
          CustomValidator.patternValidator(/[0-9]/, { hasNumber: true }),
          CustomValidator.patternValidator(/[A-Z]/, {
            hasCapitalCase: true,
          }),
          CustomValidator.patternValidator(/[ !@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, {
            hasSpecialCharacters: true,
          }),
          CustomValidator.patternValidator(/[a-z]/, {
            hasLowerCase: true,
          }),
          Validators.minLength(12),
        ]),
      ],
      confirmPassword: ['', Validators.required],
    });
    this.form.setValidators(CustomValidator.passwordMatchingValidatior);
  }

  get confirmPasswordControl(): FormControl {
    return this.form.get('confirmPassword') as FormControl;
  }

  proceed() {
    const request: IChangePassword = {
      currentPassword: this.form.value.oldPassword,
      newPassword: this.form.value.password,
    };
    this.userStore.changePassword(request);
  }

  openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Successful',
        description: `Your password has been reset.`,
        icon: SNACKBAR_ICON.LOCK,
        btnText: 'Okay, got it',
        callback: () => {
          this.dialog.closeAll();
          this.router.navigate(['/app/profile']);
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      width: '342px',
    });
  }
}

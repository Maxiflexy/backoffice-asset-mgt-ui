import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CustomInputComponent } from '../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { ActivatedRoute, Router } from '@angular/router';
import { BaseFormComponent } from '../../../shared/components/base-form/base-form';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomValidator } from '../../../shared/ui-elements/validators/custom-validator';
import { CommonModule } from '@angular/common';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { DataService } from '../../../shared/services/data.service';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { MatDialog } from '@angular/material/dialog';
import { AuthStore } from '../../../store/auth/auth.store';
import {
  ICompleteOnboardingRequest,
  SetPasswordActionType,
} from '../../../core/models/interface/onboarding.interface';

@Component({
  selector: 'app-set-password',
  imports: [
    MatIconModule,
    CustomInputComponent,
    CustomButtonComponent,
    ReactiveFormsModule,
    CommonModule,
    CustomBackButtonComponent,
  ],
  templateUrl: './set-password.html',
  styleUrl: './set-password.scss',
})
export class SetPassword extends BaseFormComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly dataService = inject(DataService);
  private readonly dialog = inject(MatDialog);
  authStore = inject(AuthStore);

  requestData: any;
  actionType!: SetPasswordActionType;
  title: string = 'Create your password';
  subTitle: string = 'Final step! Let’s create your account password.';
  btnText: string = 'Create account';
  email!: string;
  verificationCode!: string;

  constructor() {
    super();
    this.initiateForm();

    effect(() => {
      if (this.authStore.success()) {
        this.dataService.sendData(null);
        this.authStore.reset();
        this.openSuccessDialog();
      }
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const { verificationCode, email } = params;
      if (verificationCode && email) {
        this.email = email;
        this.verificationCode = verificationCode;
      }
    });

    const data = this.dataService.data();
    const hasData = !!data;
    const hasVerification = !!this.email && !!this.verificationCode;

    if (!hasData && !hasVerification) {
      this.router.navigate(['/login']);
    } else {
      this.requestData = data;
      this.actionType = data?.action;
      this.subTitle =
        this.actionType === 'reset-password'
          ? ' Let’s create your new account password.'
          : 'Final step! Let’s create your account password.';
      this.title =
        this.actionType === 'reset-password' ? 'Reset your password' : 'Create your password';
      this.btnText = this.actionType === 'reset-password' ? 'Continue' : 'Create account';
    }
  }

  initiateForm() {
    this.form = this.fb.group({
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
    if (this.actionType === 'reset-password') {
      const request = {
        email: this.requestData.email,
        password: this.form.value.password,
        verificationCode: this.requestData.verificationCode,
      };
      this.authStore.resetForgotPassword(request);
    } else {
      const request: ICompleteOnboardingRequest = {
        password: this.form.value.password,
        email: this.email,
        verificationCode: this.verificationCode,
      };
      this.authStore.completeOnboarding(request);
    }
  }

  openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title:
          this.actionType === 'reset-password'
            ? 'Password Reset Successfully'
            : 'Account Created Successfully',
        description:
          this.actionType === 'reset-password'
            ? 'Password reset successful. You can now login with your new password.'
            : `Your account has been created successfully.`,
        icon: 'check-gold',
        btnText: 'Proceed to login',
        callback: () => {
          this.dialog.closeAll();
          this.router.navigate(['/login']);
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      width: '342px',
    });
  }
}

import { Component, effect, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { CustomOtpInputComponent } from '../../../shared/components/custom-otp-input/custom-otp-input';
import { MatDialog } from '@angular/material/dialog';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { DataService } from '../../../shared/services/data.service';
import { FORGOT_PASSWORD_ROUTES } from '../../../core/constants/auth.routes.constant';
import { AuthStore } from '../../../store/auth/auth.store';
import { SetPasswordActionType } from '../../../core/models/interface/onboarding.interface';

@Component({
  selector: 'app-verify-email',
  imports: [
    MatIconModule,
    CustomButtonComponent,
    CustomBackButtonComponent,
    CustomOtpInputComponent,
  ],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail implements OnInit {
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  public readonly dataService = inject(DataService);

  authStore = inject(AuthStore);

  otpLength = 6;
  isOtpComplete = false;
  otp: string = '';
  actionType: SetPasswordActionType = 'reset-password';

  constructor() {
    effect(() => {
      const data = this.dataService.data();
      if (this.authStore.success()) {
        this.dataService.sendData({
          ...data,
          verificationCode: this.otp,
          action: this.actionType,
        });
        this.router.navigate([FORGOT_PASSWORD_ROUTES.RESET_PASSWORD]);
        this.authStore.reset();
      }

      if (this.authStore.initiateForgotPasswordSuccess()) {
        this.authStore.reset();
      }
    });
  }

  ngOnInit(): void {
    const data = this.dataService.data();
    if (!data?.email) {
      this.router.navigate([FORGOT_PASSWORD_ROUTES.ENTER_EMAIL]);
      return;
    }
  }

  resendOtp() {
    const data = this.dataService.data();
    if (data?.email) {
      this.authStore.initiateForgotPassword({ email: data.email });
    }
  }

  otpValue(otp: string) {
    if (this.otpLength === otp.length) {
      this.isOtpComplete = true;
      this.otp = otp;
    } else {
      this.isOtpComplete = false;
    }
  }

  proceed() {
    this.authStore.validateForgotPasswordOTP({
      email: this.dataService.data().email,
      verificationCode: this.otp,
    });
  }

  onClose() {
    this.dialog.closeAll();
  }
}

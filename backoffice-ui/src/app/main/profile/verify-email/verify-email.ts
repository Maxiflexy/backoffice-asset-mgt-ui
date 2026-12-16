import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { CustomOtpInputComponent } from '../../../shared/components/custom-otp-input/custom-otp-input';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';

@Component({
  selector: 'app-verify-email',
  imports: [
    MatIconModule,
    CustomButtonComponent,
    ReactiveFormsModule,
    CustomBackButtonComponent,
    CustomOtpInputComponent,
  ],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail {
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);

  email = new FormControl('', [Validators.required, Validators.email]);

  otpLength = 6;
  isOtpComplete = false;

  navigateBack() {
    this.router.navigate(['/auth']);
  }

  otpValue(otp: string) {
    if (this.otpLength === otp.length) {
      this.isOtpComplete = true;
    } else {
      this.isOtpComplete = false;
    }
  }

  openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Successful!',
        description: `Your Password has been reset.`,
        icon: 'lock',
        btnText: 'Okay, got it',
        callback: () => {
          this.onClose();
          this.router.navigate(['/app/profile']);
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      width: '342px',
    });
  }

  onClose() {
    this.dialog.closeAll();
  }
}

import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button';
import { CustomInputComponent } from '../../shared/components/custom-input/custom-input';
import { SuccessModal } from '../../shared/components/success-modal/success-modal';
import { SecretCodeField } from '../../main/profile/two-factor-auth/components/secret-code-field/secret-code-field';
import { AuthenticationService } from '../../core/services/authentication.service';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { SNACKBAR_CLASSE, SNACKBAR_ICON } from '../../core/constants/snackbar.constant';
import { TwoFaSecret } from '../../core/models/login-response.model';

type ResetStep = 'email' | 'code' | 'setup';

/**
 * Lets a user who has lost their authenticator re-enrol without being signed in:
 * email -> verification code (sent by email, or carried in the email's link) -> scan new secret.
 */
@Component({
  selector: 'app-reset-two-fa',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CustomButtonComponent,
    CustomInputComponent,
    SecretCodeField,
  ],
  templateUrl: './reset-two-fa.html',
})
export class ResetTwoFa implements OnInit {
  private readonly authService = inject(AuthenticationService);
  private readonly snackbar = inject(SnackBarService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);

  step = signal<ResetStep>('email');
  loading = signal(false);
  secret = signal<TwoFaSecret | null>(null);

  email = new FormControl('', [Validators.required, Validators.email]);
  verificationCode = new FormControl('', [Validators.required]);
  totpCode = new FormControl('', [
    Validators.required,
    Validators.pattern(/^\s*\d{3}\s?\d{3}\s*$/),
  ]);

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const email = params.get('email');
    const verificationCode = params.get('verificationCode');

    if (email) this.email.setValue(email);

    // Arrived from the link in the reset email: skip straight to validating it.
    if (email && verificationCode) {
      this.verificationCode.setValue(verificationCode);
      this.step.set('code');
      this.validateCode();
    }
  }

  sendCode(): void {
    if (this.email.invalid || this.loading()) return;
    this.loading.set(true);

    this.authService.initiate2FaReset(this.email.value!.trim()).subscribe({
      next: (response: any) => {
        this.loading.set(false);
        this.snackbar.openSnackBar(
          response?.description || 'A reset code has been sent to your email.',
          SNACKBAR_CLASSE.SUCCESS,
        );
        this.step.set('code');
      },
      error: (err: any) => this.fail(err),
    });
  }

  validateCode(): void {
    if (this.email.invalid || this.verificationCode.invalid || this.loading()) return;
    this.loading.set(true);

    this.authService
      .validate2FaResetCode(this.email.value!.trim(), this.verificationCode.value!.trim())
      .subscribe({
        next: (response: any) => {
          this.loading.set(false);
          const data: TwoFaSecret = response?.data ?? response;
          if (!data?.secret) {
            this.snackbar.openSnackBar('Could not generate a new 2FA secret.', SNACKBAR_CLASSE.ERROR);
            return;
          }
          this.secret.set(data);
          this.step.set('setup');
        },
        error: (err: any) => this.fail(err),
      });
  }

  complete(): void {
    const code = String(this.totpCode.value ?? '').replace(/\D/g, '');
    if (code.length !== 6 || !this.secret() || this.loading()) return;
    this.loading.set(true);

    this.authService
      .complete2FaReset({
        email: this.email.value!.trim(),
        verificationCode: this.verificationCode.value!.trim(),
        secret: this.secret()!.secret,
        code: Number(code),
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.openSuccessDialog();
        },
        error: (err: any) => {
          this.totpCode.reset('');
          this.fail(err);
        },
      });
  }

  back(): void {
    if (this.step() === 'setup') {
      this.secret.set(null);
      this.totpCode.reset('');
      this.step.set('code');
    } else if (this.step() === 'code') {
      this.verificationCode.reset('');
      this.step.set('email');
    } else {
      this.router.navigate(['/login']);
    }
  }

  private fail(err: any): void {
    this.loading.set(false);
    this.snackbar.openSnackBar(
      StringHelper.toTitleCase(StringHelper.getErrorMessage(err)),
      SNACKBAR_CLASSE.ERROR,
    );
  }

  private openSuccessDialog(): void {
    this.dialog.open(SuccessModal, {
      data: {
        title: '2FA reset',
        description: 'Your authenticator has been updated. Sign in with a code from the new one.',
        icon: SNACKBAR_ICON.CHECK,
        btnText: 'Go to login',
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

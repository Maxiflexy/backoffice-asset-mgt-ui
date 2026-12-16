import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { CustomInputComponent } from '../../../shared/components/custom-input/custom-input';
import { AuthenticationService } from '../../../core/services/authentication.service';
import { SnackBarService } from '../../../shared/services/snackbar.service';
import { StringHelper } from '../../../core/helpers/strings-helper';
import { SNACKBAR_CLASSE, SNACKBAR_ICON } from '../../../core/constants/snackbar.constant';
import { SecretCodeField } from './components/secret-code-field/secret-code-field';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-two-factor-auth',
  imports: [
    CommonModule,
    MatIconModule,
    ReactiveFormsModule,
    CustomButtonComponent,
    CustomInputComponent,
    SecretCodeField,
  ],
  templateUrl: './two-factor-auth.html',
  styleUrl: './two-factor-auth.scss',
})
export class TwoFactorAuth implements OnInit {
  private readonly authService = inject(AuthenticationService);
  private readonly snackbar = inject(SnackBarService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);

  readonly authenticatorApps = ['Google Authenticator', 'Microsoft Authenticator', 'Authy'];

  fetchingSetup = signal(false);
  setupError = signal(false);
  verifying = signal(false);
  showSuccess = signal(false);

  secret = signal('');
  qrDataUri = signal('');

  codeForm!: FormGroup;
  appControl = new FormControl('Google Authenticator');

  ngOnInit(): void {
    this.codeForm = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
    });
    this.loadSetup();
  }

  get codeField(): FormControl {
    return this.codeForm.get('code') as FormControl;
  }

  get canSubmit(): boolean {
    return this.codeForm.valid && !this.verifying() && !!this.secret();
  }

  loadSetup(): void {
    this.fetchingSetup.set(true);
    this.setupError.set(false);
    this.authService.setup2FA().subscribe({
      next: (response: any) => {
        const data = response?.data ?? response;
        this.secret.set(data.secret ?? '');
        this.qrDataUri.set(data.qrDataUri ?? '');
        this.fetchingSetup.set(false);
      },
      error: () => {
        this.fetchingSetup.set(false);
        this.setupError.set(true);
        this.snackbar.openSnackBar('Failed to load 2FA setup', SNACKBAR_CLASSE.ERROR);
      },
    });
  }

  complete(): void {
    if (!this.canSubmit) return;
    this.verifying.set(true);
    this.authService
      .completeSetup2FA({ secret: this.secret(), code: Number(this.codeField.value) })
      .subscribe({
        next: () => {
          this.verifying.set(false);
          this.authService.updateTwoFaStatus(true);
          this.openSuccessDialog();
        },
        error: (err: any) => {
          this.verifying.set(false);
          this.snackbar.openSnackBar(StringHelper.getErrorMessage(err), SNACKBAR_CLASSE.ERROR);
        },
      });
  }

  done(): void {
    this.router.navigateByUrl('/app/profile');
  }

  goBack(): void {
    this.router.navigateByUrl('/app/profile');
  }

  openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title: '2FA Enabled',
        description: `You have successfully setup 2FA on your account.`,
        icon: SNACKBAR_ICON.CHECK,
        btnText: 'Okay, got it',
        callback: () => {
          this.dialog.closeAll();
          this.done();
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      width: '342px',
    });
  }
}

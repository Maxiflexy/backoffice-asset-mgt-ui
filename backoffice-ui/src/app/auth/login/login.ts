import { Component, effect, inject, untracked } from '@angular/core';
import { CustomButtonComponent } from '../../shared/components/custom-button/custom-button';
import { CustomInputComponent } from '../../shared/components/custom-input/custom-input';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { BaseFormComponent } from '../../shared/components/base-form/base-form';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ThemeService } from '../../shared/services/theme.service';
import { AuthStore } from '../../store/auth/auth.store';
import { ILoginRequest } from '../../core/models/interface/onboarding.interface';
import { SecretCodeField } from '../../main/profile/two-factor-auth/components/secret-code-field/secret-code-field';

@Component({
  selector: 'app-login',
  imports: [
    CustomButtonComponent,
    CustomInputComponent,
    ReactiveFormsModule,
    RouterLink,
    SecretCodeField,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login extends BaseFormComponent {
  clientLogo!: SafeUrl;
  client: string = 'blackcod';
  twoFaForm!: FormGroup;

  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly themeService = inject(ThemeService);
  readonly activeTheme = this.themeService.activeTheme;

  private readonly sanitizer = inject(DomSanitizer);

  authStore = inject(AuthStore);

  constructor() {
    super();
    this.buildForm();

    effect(() => {
      const logo = this.activeTheme() === 'light' ? 'blackcod-dark' : 'blackcod';
      this.clientLogo = this.sanitizer.bypassSecurityTrustUrl(`assets/icons/${logo}-logo.svg`);
    });

    // Clear the code after a rejected attempt so the next one starts clean.
    effect(() => {
      if (this.authStore.twoFaFailedAttempts() > 0) {
        untracked(() => this.twoFaCode.reset(''));
      }
    });

    // Leaving the code screen (back link, too many attempts) shouldn't carry the old code over.
    effect(() => {
      if (!this.authStore.twoFaRequired()) {
        untracked(() => this.twoFaCode.reset(''));
      }
    });
  }

  buildForm() {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
    this.twoFaForm = this.fb.group({
      code: ['', [Validators.required, Validators.pattern(/^\s*\d{3}\s?\d{3}\s*$/)]],
    });
  }

  proceed() {
    if (this.authStore.loading() || this.form.invalid) return;
    const request: ILoginRequest = {
      username: this.form.value.email,
      password: this.form.value.password,
      timestamp: '',
      nonce: '',
    };

    this.authStore.login(request);
  }

  get twoFaCode(): FormControl {
    return this.twoFaForm.get('code') as FormControl;
  }

  proceedTwoFa() {
    // Authenticator apps often display/copy the code as "123 456".
    const code = String(this.twoFaForm.value.code ?? '').replace(/\D/g, '');
    if (this.authStore.loading() || code.length !== 6 || !this.authStore.twoFaReference()) return;

    this.authStore.twoFaSignIn({
      reference: this.authStore.twoFaReference()!,
      code: Number(code),
    });
  }
}

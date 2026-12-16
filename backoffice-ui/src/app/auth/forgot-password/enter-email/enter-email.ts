import { Component, effect, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CustomInputComponent } from '../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { AuthStore } from '../../../store/auth/auth.store';
import { DataService } from '../../../shared/services/data.service';
import { FORGOT_PASSWORD_ROUTES } from '../../../core/constants/auth.routes.constant';

@Component({
  selector: 'app-enter-email',
  imports: [
    MatIconModule,
    CustomInputComponent,
    CustomButtonComponent,
    ReactiveFormsModule,
    CustomBackButtonComponent,
  ],
  templateUrl: './enter-email.html',
  styleUrl: './enter-email.scss',
})
export class EnterEmail {
  private readonly router = inject(Router);
  private readonly dataService = inject(DataService);

  authStore = inject(AuthStore);
  email: FormControl = new FormControl('', Validators.required);

  constructor() {
    effect(() => {
      if (!this.authStore.initiateForgotPasswordSuccess()) return;

      this.dataService.sendData({
        description: this.authStore.response().description,
        email: this.email.value,
      });
      this.router.navigate([FORGOT_PASSWORD_ROUTES.VERIFY_EMAIL]);
      this.authStore.reset();
    });
  }

  navigateBack() {
    this.router.navigate(['/auth']);
  }

  proceed() {
    this.authStore.initiateForgotPassword({ email: this.email.value });
  }
}

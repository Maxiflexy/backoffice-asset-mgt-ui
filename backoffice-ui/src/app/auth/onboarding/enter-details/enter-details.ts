import { Component, inject, OnInit } from '@angular/core';
import { CustomInputComponent } from '../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { BaseFormComponent } from '../../../shared/components/base-form/base-form';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DataService } from '../../../shared/services/data.service';
import { SetPasswordActionType } from '../../../core/models/interface/onboarding.interface';


@Component({
  selector: 'app-enter-details',
  imports: [CustomInputComponent, CustomButtonComponent, ReactiveFormsModule],
  templateUrl: './enter-details.html',
  styleUrl: './enter-details.scss',
})
export class EnterDetails extends BaseFormComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly dataService = inject(DataService);
  private readonly route = inject(ActivatedRoute);

  email!: string;
  verificationCode!: string;
  actionType: SetPasswordActionType = 'onboarding';

  constructor() {
    super();
    this.buildForm();
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const { verificationCode, email } = params;
      if (verificationCode && email) {
        this.email = email;
        this.verificationCode = verificationCode;
      } else {
        this.router.navigate(['/login']);
      }
    });

    const data = this.dataService.data();
    if (data && data.action === this.actionType) {
      this.form.patchValue({
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
      });
    }
  }

  buildForm() {
    this.form = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      phoneNumber: ['', [Validators.required]],
    });
  }

  proceed() {
    this.dataService.sendData({
      action: this.actionType,
      email: this.email,
      verificationCode: this.verificationCode,
      ...this.form.value,
    });
    this.router.navigate(['/auth/onboarding/set-password']);
  }
}

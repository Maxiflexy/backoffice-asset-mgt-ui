import { Component, effect, inject } from '@angular/core';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { MatDialog } from '@angular/material/dialog';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import { LimitsStore } from '../../../../store/limits/limits.store';
import { Router } from '@angular/router';
import { MoneyHelper } from '../../../../core/helpers/money.helper';

@Component({
  selector: 'app-edit-default-limit',
  imports: [
    CustomBackButtonComponent,
    ReactiveFormsModule,
    CustomInputComponent,
    CustomButtonComponent,
  ],
  templateUrl: './edit-default-limit.html',
  styleUrl: './edit-default-limit.scss',
})
export class EditDefaultLimit extends BaseFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  readonly limitsStore = inject(LimitsStore);

  constructor() {
    super();
    effect(() => {
      if (this.limitsStore.success()) {
        this.prefillForm();
      }
    });

    effect(() => {
      if (this.limitsStore.saveSuccess()) {
        this.openSuccessDialog();
        this.limitsStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.limitsStore.getLimits();
  }

  initForm() {
    this.form = this.fb.group({
      fundingGlobalAmount: ['', Validators.required],
      fundingDefaultAmount: ['', Validators.required],
      disbursementGlobalAmount: ['', Validators.required],
      disbursementDefaultAmount: ['', Validators.required],
      portfolioValueGlobalAmount: ['', Validators.required],
      portfolioValueDefaultAmount: ['', Validators.required],
    });
  }

  prefillForm() {
    const configs = this.limitsStore.limitConfigurations();
    const get = (activity: string) => configs.find((c) => c.limitActivity === activity);

    const funding = get('FUNDING');
    const disbursement = get('DISBURSEMENT');
    const portfolio = get('PORTFOLIO_VALUE');

    this.form.patchValue({
      fundingGlobalAmount: funding?.globalAmount ?? '',
      fundingDefaultAmount: funding?.defaultAmount ?? '',
      disbursementGlobalAmount: disbursement?.globalAmount ?? '',
      disbursementDefaultAmount: disbursement?.defaultAmount ?? '',
      portfolioValueGlobalAmount: portfolio?.globalAmount ?? '',
      portfolioValueDefaultAmount: portfolio?.defaultAmount ?? '',
    });
  }

  proceed() {
    if (this.form.invalid) return;

    const v = this.form.value;


    this.limitsStore.setLimits({
      limitConfigurations: [
        {
          limitActivity: 'FUNDING',
          globalAmount: MoneyHelper.normalizeInputValue(String(v.fundingGlobalAmount)),
          defaultAmount: MoneyHelper.normalizeInputValue(String(v.fundingDefaultAmount)),
        },
        {
          limitActivity: 'DISBURSEMENT',
          globalAmount: MoneyHelper.normalizeInputValue(String(v.disbursementGlobalAmount)),
          defaultAmount: MoneyHelper.normalizeInputValue(String(v.disbursementDefaultAmount)),
        },
        {
          limitActivity: 'PORTFOLIO_VALUE',
          globalAmount: MoneyHelper.normalizeInputValue(String(v.portfolioValueGlobalAmount)),
          defaultAmount: MoneyHelper.normalizeInputValue(String(v.portfolioValueDefaultAmount)),
        },
      ],
    });
  }

  openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Limits updated',
        description: 'You have successfully sent a request to update the default limits.',
        icon: SNACKBAR_ICON.MESSAGE,
        btnText: 'Okay, got it',
        callback: () => {
          this.dialog.closeAll();
          this.router.navigate(['/app/settings/limit-config']);
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });
  }
}

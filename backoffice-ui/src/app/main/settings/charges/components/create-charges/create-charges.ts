import { Component, effect, inject } from '@angular/core';
import { CustomModalComponent } from '../../../../../shared/components/custom-modal/custom-modal';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomInputComponent } from '../../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../../shared/components/custom-button/custom-button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogClose, MatDialogRef } from '@angular/material/dialog';
import { BaseFormComponent } from '../../../../../shared/components/base-form/base-form';
import {
  ChargesResponse,
  FEE_CALCULATION_TYPES,
  TRANSACTION_CHANNELS,
  TRANSACTION_FLOWS,
} from '../../../../../core/models/class/charges.model';
import { ChargesStore } from '../../../../../store/chrages/charges.store';
import { SuccessModal } from '../../../../../shared/components/success-modal/success-modal';
import { SNACKBAR_ICON } from '../../../../../core/constants/snackbar.constant';
import { MoneyHelper } from '../../../../../core/helpers/money.helper';

@Component({
  selector: 'app-create-charges',
  imports: [
    CustomModalComponent,
    CommonModule,
    ReactiveFormsModule,
    CustomInputComponent,
    CustomButtonComponent,
    MatDialogClose,
  ],
  templateUrl: './create-charges.html',
  styleUrl: './create-charges.scss',
})
export class CreateCharges extends BaseFormComponent {
  isEditting: boolean = false;

  transactionFlows = TRANSACTION_FLOWS;
  transactionChannels = TRANSACTION_CHANNELS;
  feeCalculationTypes = FEE_CALCULATION_TYPES;
  currencies = ['NGN', 'USD'];

  private readonly dialogRef = inject(MatDialogRef<CreateCharges>);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  public readonly chargesStore = inject(ChargesStore);
  private readonly dialogData = inject<{ charge: ChargesResponse }>(MAT_DIALOG_DATA);
  charge!: ChargesResponse;
  feeCalculationType!: 'FIXED_AMOUNT' | 'PERCENTAGE';

  constructor() {
    super();
    this.charge = this.dialogData?.charge;
    this.isEditting = !!this.charge?.transactionChargeId;
    this.feeCalculationType = this.charge?.feeCalculationType;
    this.buildForm();

    effect(() => {
      if (this.chargesStore.createSuccess() || this.chargesStore.updateSuccess()) {
        this.openSuccessDialog();
        this.chargesStore.reset();
      }
    });
  }

  buildForm() {
    this.form = this.fb.group({
      transactionFlow: [this.charge?.transactionFlow ?? '', Validators.required],
      transactionChannel: [this.charge?.transactionChannel ?? '', Validators.required],
      feeCalculationType: [this.charge?.feeCalculationType ?? '', Validators.required],
      currency: [this.charge?.currency ?? '', Validators.required],

      feeAmount: [this.charge?.feeAmount ?? ''],
      feeRate: [this.charge?.feeRate ?? ''],
      minimumFeeAmount: [this.charge?.minimumFeeAmount ?? ''],
      maximumFeeAmount: [this.charge?.maximumFeeAmount ?? ''],
    });
  }

  onFeeCalculationTypeChange(type: 'FIXED_AMOUNT' | 'PERCENTAGE'): void {
    this.feeCalculationType = type;

    const feeAmount = this.form.get('feeAmount');
    const feeRate = this.form.get('feeRate');
    const minimumFeeAmount = this.form.get('minimumFeeAmount');
    const maximumFeeAmount = this.form.get('maximumFeeAmount');

    const isFixedAmount = type === 'FIXED_AMOUNT';

    feeAmount?.setValidators(isFixedAmount ? [Validators.required] : []);
    feeRate?.setValidators(isFixedAmount ? [] : [Validators.required]);
    minimumFeeAmount?.setValidators(isFixedAmount ? [] : [Validators.required]);
    maximumFeeAmount?.setValidators(isFixedAmount ? [] : [Validators.required]);

    if (isFixedAmount) {
      feeRate?.setValue('');
      minimumFeeAmount?.setValue('');
      maximumFeeAmount?.setValue('');
    } else {
      feeAmount?.setValue('');
    }

    feeAmount?.updateValueAndValidity();
    feeRate?.updateValueAndValidity();
    minimumFeeAmount?.updateValueAndValidity();
    maximumFeeAmount?.updateValueAndValidity();
  }

  formatAmount(amount: string | number) {
    if (!amount) {
      return '';
    }
    return MoneyHelper.normalizeInputValue(amount.toString());
  }

  proceed() {
    const request = {
      ...this.form.value,
      feeAmount: this.formatAmount(this.form.value.feeAmount),
      feeRate: this.formatAmount(this.form.value.feeRate),
      minimumFeeAmount: this.formatAmount(this.form.value.minimumFeeAmount),
      maximumFeeAmount: this.formatAmount(this.form.value.maximumFeeAmount),
    };
    if (this.isEditting) {
      this.chargesStore.updateCharges({
        ...request,
        transactionChargeId: this.charge.transactionChargeId,
      });
    } else {
      this.chargesStore.createCharges(request);
    }
  }

  openSuccessDialog() {
    this.dialogRef.close();
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent',
        description: `You have successfully sent a request to ${this.isEditting ? 'update' : 'create'} a charge.`,
        icon: SNACKBAR_ICON.MESSAGE,
        btnText: 'Okay, got it',
        callback: () => {
          this.dialog.closeAll();
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      width: '342px',
    });
  }
}

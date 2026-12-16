import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomerService } from '../../../../../shared/services/customer.service';
import { CustomButtonComponent } from '../../../../../shared/components/custom-button/custom-button';
import { CustomInputComponent } from '../../../../../shared/components/custom-input/custom-input';
import { SnackBarService } from '../../../../../shared/services/snackbar.service';
import { StringHelper } from '../../../../../core/helpers/strings-helper';
import { MoneyHelper } from '../../../../../core/helpers/money.helper';
import { SuccessModal } from '../../../../../shared/components/success-modal/success-modal';
import { SNACKBAR_ICON } from '../../../../../core/constants/snackbar.constant';
import { MatDialog } from '@angular/material/dialog';

interface LimitAmount {
  limitActivity: string;
  limitAmount: number;
}

const DEFAULT_ACTIVITIES = ['FUNDING', 'DISBURSEMENT', 'PORTFOLIO_VALUE'];

@Component({
  selector: 'app-customer-limits',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgxSkeletonLoaderModule,
    CustomButtonComponent,
    CustomInputComponent,
  ],
  templateUrl: './customer-limits.html',
  styleUrl: './customer-limits.scss',
})
export class CustomerLimits implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly customerService = inject(CustomerService);
  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(SnackBarService);

  customerId!: string;
  loading = signal(false);
  saving = signal(false);
  editMode = signal(false);
  limits = signal<LimitAmount[]>([]);
  form!: FormGroup;

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.customerId = params['id'];
      if (this.customerId) {
        this.loadLimits();
      }
    });
  }

  loadLimits() {
    this.loading.set(true);
    this.customerService.getCustomerLimits(this.customerId).subscribe({
      next: (response: any) => {
        const returned: LimitAmount[] = response?.data?.limitConfigurations ?? [];
        const returnedMap = new Map(returned.map((l) => [l.limitActivity, l.limitAmount]));
        const merged = DEFAULT_ACTIVITIES.map((activity) => ({
          limitActivity: activity,
          limitAmount: returnedMap.get(activity) ?? 0,
        }));
        // Append any extra activities the API returned that aren't in defaults
        for (const item of returned) {
          if (!DEFAULT_ACTIVITIES.includes(item.limitActivity)) {
            merged.push(item);
          }
        }
        this.limits.set(merged);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        const error = StringHelper.getErrorMessage(err as any);
        this.snackBar.openSnackBar(StringHelper.toTitleCase(error), 'error-snackbar');
        this.loading.set(false);
      },
    });
  }

  enterEditMode() {
    this.buildForm();
    this.editMode.set(true);
  }

  cancelEdit() {
    this.editMode.set(false);
  }

  buildForm() {
    const controls: Record<string, any> = {};
    for (const limit of this.limits()) {
      controls[limit.limitActivity] = [limit.limitAmount ?? '', Validators.required];
    }
    this.form = this.fb.group(controls);
  }

  getControl(activity: string) {
    return this.form.get(activity) as any;
  }

  save() {
    if (this.form.invalid) return;

    const limitAmounts: LimitAmount[] = this.limits().map((limit) => ({
      limitActivity: limit.limitActivity,
      limitAmount: +MoneyHelper.normalizeInputValue(String(this.form.value[limit.limitActivity])),
    }));

    this.saving.set(true);
    this.customerService.setCustomerLimits(this.customerId, { limitAmounts }).subscribe({
      next: () => {
        this.saving.set(false);
        this.editMode.set(false);
        this.openSuccessDialog();
      },
      error: (err: unknown) => {
        const error = StringHelper.getErrorMessage(err as any);
        this.snackBar.openSnackBar(StringHelper.toTitleCase(error), 'error-snackbar');
        this.saving.set(false);
      },
    });
  }

  openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent for approval',
        description:
          'Your request to update customer limits has been sent to an approver. waiting approval.',
        icon: SNACKBAR_ICON.MESSAGE,
        btnText: 'Okay, got it',
        callback: () => {
          this.dialog.closeAll();
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });
  }

  formatActivity(activity: string): string {
    return activity.replace(/_/g, ' ');
  }
}

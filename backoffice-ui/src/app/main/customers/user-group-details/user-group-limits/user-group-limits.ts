import { Component, inject, Input, OnChanges, signal, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomerService } from '../../../../shared/services/customer.service';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { SnackBarService } from '../../../../shared/services/snackbar.service';
import { StringHelper } from '../../../../core/helpers/strings-helper';

interface LimitAmount {
  limitActivity: string;
  limitAmount: number;
}

const DEFAULT_ACTIVITIES = ['FUNDING', 'DISBURSEMENT', 'PORTFOLIO_VALUE'];

@Component({
  selector: 'app-user-group-limits',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgxSkeletonLoaderModule,
    CustomButtonComponent,
    CustomInputComponent,
  ],
  templateUrl: './user-group-limits.html',
  styleUrl: './user-group-limits.scss',
})
export class UserGroupLimits implements OnChanges {
  @Input() groupId!: string;

  private readonly customerService = inject(CustomerService);
  private readonly fb = inject(FormBuilder);
  private readonly snackBar = inject(SnackBarService);

  loading = signal(false);
  saving = signal(false);
  editMode = signal(false);
  limits = signal<LimitAmount[]>([]);
  form!: FormGroup;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['groupId']?.currentValue) {
      this.loadLimits();
    }
  }

  loadLimits() {
    this.loading.set(true);
    this.customerService.getUserGroupLimits(this.groupId).subscribe({
      next: (response: any) => {
        const returned: LimitAmount[] = response?.data?.limitConfigurations ?? [];
        const returnedMap = new Map(returned.map((l) => [l.limitActivity, l.limitAmount]));
        const merged = DEFAULT_ACTIVITIES.map((activity) => ({
          limitActivity: activity,
          limitAmount: returnedMap.get(activity) ?? 0,
        }));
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
      limitAmount: +this.form.value[limit.limitActivity],
    }));

    this.saving.set(true);
    this.customerService.setUserGroupLimits(this.groupId, { limitAmounts }).subscribe({
      next: () => {
        this.saving.set(false);
        this.editMode.set(false);
        this.limits.set(limitAmounts);
        this.snackBar.openSnackBar('Group limits updated successfully', 'success-snackbar');
      },
      error: (err: unknown) => {
        const error = StringHelper.getErrorMessage(err as any);
        this.snackBar.openSnackBar(StringHelper.toTitleCase(error), 'error-snackbar');
        this.saving.set(false);
      },
    });
  }

  formatActivity(activity: string): string {
    return activity.replace(/_/g, ' ');
  }
}

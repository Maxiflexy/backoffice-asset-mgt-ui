import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { CustomInputComponent } from '../../../shared/components/custom-input/custom-input';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { PushNotificationStore } from '../../../store/push-notification/push-notification.store';
import { SNACKBAR_ICON } from '../../../core/constants/snackbar.constant';
import { DeviceType } from '../../../core/models/class/push-notification.model';
import {
  CustomerPickerModal,
  CustomerPickerResult,
} from '../components/customer-picker/customer-picker';
import moment from 'moment';

const TIME_OPTIONS: string[] = (() => {
  const times: string[] = [];
  for (let h = 0; h < 24; h++) {
    const label =
      h === 0 ? '12:00 AM' : h < 12 ? `${h}:00 AM` : h === 12 ? '12:00 PM' : `${h - 12}:00 PM`;
    times.push(label);
  }
  return times;
})();

const DEVICE_TYPE_OPTIONS: DeviceType[] = ['ANDROID', 'IOS'];

@Component({
  selector: 'app-notifications-create',
  imports: [CommonModule, ReactiveFormsModule, CustomButtonComponent, CustomInputComponent, CustomBackButtonComponent],
  templateUrl: './create.html',
  styleUrl: './create.scss',
})
export class NotificationsCreate {
  readonly breadcrumb = ['Push Notifications', 'Create Push Notification'];
  readonly timeOptions = TIME_OPTIONS;
  readonly deviceTypeOptions = DEVICE_TYPE_OPTIONS;

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  readonly store = inject(PushNotificationStore);

  isScheduled = signal(false);
  selectedCustomers = signal<CustomerPickerResult[]>([]);
  form: FormGroup;
  readonly isFormValid: ReturnType<typeof computed<boolean>>;

  constructor() {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(100)]],
      body: ['', [Validators.required, Validators.maxLength(500)]],
      imageLink: [''],
      deviceTypes: [[]],
      pushDate: [''],
      pushTime: ['12:00 PM'],
    });

    const formStatus = toSignal(this.form.statusChanges, { initialValue: this.form.status });

    this.isFormValid = computed(() => {
      const status = formStatus();
      if (status !== 'VALID') return false;
      if (this.isScheduled() && !this.form.get('pushDate')?.value) return false;
      return true;
    });

    effect(() => {
      if (this.store.createSuccess()) {
        this.openSuccessModal();
        this.store.reset();
      }
    });
  }

  getControl(name: string): FormControl {
    return this.form.get(name) as FormControl;
  }

  setScheduled(value: boolean): void {
    this.isScheduled.set(value);
    if (value) {
      this.form.get('pushDate')?.setValidators(Validators.required);
    } else {
      this.form.get('pushDate')?.clearValidators();
      this.form.get('pushDate')?.setValue('');
    }
    this.form.get('pushDate')?.updateValueAndValidity();
  }

  private buildScheduledAt(): string | undefined {
    const date = this.form.get('pushDate')?.value;
    const time = this.form.get('pushTime')?.value ?? '12:00 PM';
    if (!date) return undefined;
    return moment(`${date} ${time}`, 'YYYY-MM-DD h:mm A').toISOString();
  }

  openCustomerPicker(): void {
    const dialogRef = this.dialog.open(CustomerPickerModal, {
      data: this.selectedCustomers(),
      disableClose: false,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      width: '800px',
      maxWidth: '95vw',
      height: '80vh',
    });
    dialogRef.afterClosed().subscribe((result: CustomerPickerResult[] | undefined) => {
      if (result !== undefined) {
        this.selectedCustomers.set(result);
      }
    });
  }

  removeCustomer(id: string): void {
    this.selectedCustomers.update((list) => list.filter((c) => c.id !== id));
  }

  submit(): void {
    if (!this.isFormValid()) return;
    const { title, body, imageLink, deviceTypes } = this.form.value;
    this.store.createNotification({
      title,
      body,
      imageLink: imageLink || undefined,
      deviceTypes: deviceTypes?.length ? deviceTypes : undefined,
      customerIds: this.selectedCustomers().length
        ? this.selectedCustomers().map((c) => c.id)
        : undefined,
      scheduledAt: this.isScheduled() ? this.buildScheduledAt() : undefined,
    });
  }

  private openSuccessModal(): void {
    const dialogRef = this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent',
        description: 'Your have successfully sent a request to create a push notification.',
        icon: SNACKBAR_ICON.MESSAGE,
        btnText: 'Okay, got it',
        callback: () => this.dialog.closeAll(),
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });
    dialogRef.afterClosed().subscribe(() => {
      this.router.navigate(['/app/notifications/home']);
    });
  }
}

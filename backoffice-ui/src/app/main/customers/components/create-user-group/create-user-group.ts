import { Component, effect, inject } from '@angular/core';
import { CustomModalComponent } from '../../../../shared/components/custom-modal/custom-modal';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { MatDialog, MatDialogClose, MatDialogRef } from '@angular/material/dialog';
import { InviteUser } from '../../../users-and-roles/components/invite-user/invite-user';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';
import { CustomerStore } from '../../../../store/customer/customer.store';
import { CreateGroup } from '../../../../core/models/class/customer.model';
import { MoneyHelper } from '../../../../core/helpers/money.helper';

@Component({
  selector: 'app-create-user-group',
  imports: [
    CustomModalComponent,
    CommonModule,
    ReactiveFormsModule,
    CustomInputComponent,
    CustomButtonComponent,
    MatDialogClose,
  ],
  templateUrl: './create-user-group.html',
  styleUrl: './create-user-group.scss',
})
export class CreateUserGroup extends BaseFormComponent {
  private readonly dialogRef = inject(MatDialogRef<InviteUser>);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);

  readonly customerStore = inject(CustomerStore);

  constructor() {
    super();
    this.buildForm();

    effect(() => {
      if (this.customerStore.createSuccess()) {
        this.openSuccessDialog();
        this.customerStore.reset();
      }
    });
  }

  proceed() {
    const amount = MoneyHelper.normalizeInputValue(this.form.value.transactionLimit).toString();
    const request: CreateGroup = {
      transactionLimit: amount,
      name: this.form.value.userGroup,
    };

    this.customerStore.createCustomerUserGroup(request);
  }

  buildForm() {
    this.form = this.fb.group({
      transactionLimit: ['', Validators.required],
      userGroup: ['', Validators.required],
    });
  }

  openSuccessDialog() {
    this.dialogRef.close();
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent',
        description: `You have successfully sent a request to create this user group. `,
        icon: 'message-gold',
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
}

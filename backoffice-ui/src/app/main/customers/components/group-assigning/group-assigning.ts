import { Component, effect, inject, signal } from '@angular/core';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';
import { MAT_DIALOG_DATA, MatDialog, MatDialogClose, MatDialogRef } from '@angular/material/dialog';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { CustomModalComponent } from '../../../../shared/components/custom-modal/custom-modal';
import { CommonModule } from '@angular/common';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { Router } from '@angular/router';
import { CustomerStore } from '../../../../store/customer/customer.store';
import { UserGroup } from '../../../../core/models/class/customer.model';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';

@Component({
  selector: 'app-group-assigning',
  imports: [
    CustomModalComponent,
    CommonModule,
    ReactiveFormsModule,
    CustomInputComponent,
    CustomButtonComponent,
    MatDialogClose,
  ],
  templateUrl: './group-assigning.html',
  styleUrl: './group-assigning.scss',
})
export class GroupAssigning {
  private readonly dialogRef = inject(MatDialogRef<GroupAssigning>);
  private readonly dialogData = inject<{ id: string }>(MAT_DIALOG_DATA);
  private readonly dialog = inject(MatDialog);
  public readonly customerStore = inject(CustomerStore);

  userGroups = signal<UserGroup[]>([]);

  constructor() {
    effect(() => {
      if (this.customerStore.success()) {
        this.userGroups.set(this.customerStore.response()?.content || []);
        this.customerStore.reset();
      }
    });

    effect(() => {
      if (this.customerStore.assignSuccess()) {
        this.openSuccessDialog();
        this.customerStore.reset();
      }
    });
  }

  ngOnInit() {
    this.customerStore.getCustomerUserGroups({ pageNumber: 0, pageSize: 20 });
  }

  group: FormControl = new FormControl();

  proceed() {
    this.customerStore.assignSingleUserGroup({
      customerId: this.dialogData.id,
      userGroupId: this.group.value.id,
    });
  }

  openSuccessDialog() {
    this.dialogRef.close();
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent',
        description: `You have successfully sent a request to assign a user group to this customer. `,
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
}

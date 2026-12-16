import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { CustomModalComponent } from '../../../../shared/components/custom-modal/custom-modal';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef, MatDialogClose } from '@angular/material/dialog';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { UserStore } from '../../../../store/user/user.store';
import {
  BackOfficeUser,
  BackOfficeUserRole,
  IUpdateBackOfficeUser,
} from '../../../../core/models/class/User-and-role.model';
import { RoleStore } from '../../../../store/role/role.store';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';

@Component({
  selector: 'app-edit-user-details',
  imports: [
    CustomModalComponent,
    CommonModule,
    ReactiveFormsModule,
    CustomInputComponent,
    CustomButtonComponent,
    MatDialogClose,
  ],
  templateUrl: './edit-user-details.html',
  styleUrl: './edit-user-details.scss',
})
export class EditUserDetails extends BaseFormComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly dialogData = inject<{ userDetails: BackOfficeUser }>(MAT_DIALOG_DATA);
  public readonly userStore = inject(UserStore);
  public readonly roleStore = inject(RoleStore);

  userDetails: BackOfficeUser;
  roles = signal<string[]>([]);

  constructor() {
    super();
    this.userDetails = this.dialogData.userDetails;
    this.initForm();
    this.populateForm();

    effect(() => {
      if (this.roleStore.success()) {
        const response = this.roleStore.response();
        this.roles.set(response || []);
        const activeRole = response.find(
          (role: BackOfficeUserRole) => role.name === this.userDetails.roleName,
        );
        this.form.get('role')?.setValue(activeRole);
        this.roleStore.reset();
      }
    });

    effect(() => {
      if (this.userStore.updateSuccess()) {
        this.openSuccessDialog();
        this.userStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.roleStore.getBackOfficeRoles();
  }

  private initForm(): void {
    this.form = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.email, Validators.required]],
      role: ['', Validators.required],
    });
  }

  private populateForm() {
    this.form.patchValue({
      firstName: this.userDetails.firstName,
      lastName: this.userDetails.lastName,
      email: this.userDetails.email,
    });
  }

  /** Save stays disabled until something actually differs from the loaded user. */
  hasChanges(): boolean {
    const value = this.form.getRawValue();
    const same = (a: any, b: any) => String(a ?? '').trim() === String(b ?? '').trim();
    return !(
      same(value.firstName, this.userDetails.firstName) &&
      same(value.lastName, this.userDetails.lastName) &&
      same(String(value.email ?? '').toLowerCase(), String(this.userDetails.email ?? '').toLowerCase()) &&
      same(value.role?.name, this.userDetails.roleName)
    );
  }

  proceed() {
    if (!this.hasChanges()) {
      return;
    }
    const request: IUpdateBackOfficeUser = {
      backofficeUserId: this.userDetails.id,
      email: this.form.value.email,
      firstName: this.form.value.firstName,
      lastName: this.form.value.lastName,
      roleId: this.form.value.role.id,
    };
    this.userStore.updateBackOfficeUser(request);
  }

  openSuccessDialog() {
    this.dialogRef.close();
    this.dialog.open(SuccessModal, {
      data: {
        title: 'User details sent for approval',
        description: `You have successfully sent this user's details for approval.`,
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

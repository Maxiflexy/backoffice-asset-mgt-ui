import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { CustomModalComponent } from '../../../../shared/components/custom-modal/custom-modal';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { PermissionsComponent } from '../permissions/permissions';
import { RoleStore } from '../../../../store/role/role.store';
import { UserStore } from '../../../../store/user/user.store';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import { IBackOfficeInviteRequest } from '../../../../core/models/class/User-and-role.model';

@Component({
  selector: 'app-invite-user',
  imports: [
    CustomModalComponent,
    CommonModule,
    ReactiveFormsModule,
    CustomInputComponent,
    CustomButtonComponent,
    PermissionsComponent,
  ],
  templateUrl: './invite-user.html',
  styleUrl: './invite-user.scss',
})
export class InviteUser extends BaseFormComponent implements OnInit {
  rolePermissions = signal<string[]>([]);
  roles = signal<string[]>([]);

  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<InviteUser>);
  public readonly roleStore = inject(RoleStore);
  public readonly userStore = inject(UserStore);

  constructor() {
    super();
    this.initForm();

    effect(() => {
      if (this.userStore.success()) {
        this.openSuccessDialog();
        this.userStore.reset();
      }
    });

    effect(() => {
      if (this.roleStore.success()) {
        this.roles.set(this.roleStore.response() || []);
        this.roleStore.reset();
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

  getRolePermissions(event: any) {
    this.rolePermissions.set(event?.permissionCodes || []);
  }

  proceed() {
    const request: IBackOfficeInviteRequest = {
      firstName: this.form.value.firstName,
      lastName: this.form.value.lastName,
      email: this.form.value.email,
      roleId: this.form.value.role.id,
      userType: 'LOCAL',
    };
    this.userStore.inviteBackOfficeUser(request);
  }

  openSuccessDialog() {
    this.dialogRef.close();
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Invite sent for approval',
        description: `You have successfully sent an invite and it’s awaiting approval.`,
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

  close() {
    this.dialogRef.close();
  }
}

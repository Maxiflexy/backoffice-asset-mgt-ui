import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { PermissionsComponent } from '../../components/permissions/permissions';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { MatDialog } from '@angular/material/dialog';
import { RoleStore } from '../../../../store/role/role.store';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';
import { FormBuilder, Validators } from '@angular/forms';
import {
  BackOfficeRoleDetails,
  IcreateBackoffice,
} from '../../../../core/models/class/User-and-role.model';
import { ActivatedRoute, Router } from '@angular/router';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';

@Component({
  selector: 'app-create',
  imports: [
    CustomBackButtonComponent,
    CustomButtonComponent,
    CustomInputComponent,
    PermissionsComponent,
  ],
  templateUrl: './create.html',
  styleUrl: './create.scss',
})
export class Create extends BaseFormComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private route = inject(ActivatedRoute);

  permissions = signal<string[]>([]);
  selectedPermissions = signal<string[]>([]);
  editRoleDetails!: BackOfficeRoleDetails;

  roleStore = inject(RoleStore);
  isEdit: boolean = false;
  breadcrumbList = signal<string[]>([]);

  constructor() {
    super();
    this.breadcrumbList.set(['Roles', 'Create role']);

    this.initForm();

    effect(() => {
      if (this.roleStore.PermissionSuccess()) {
        this.permissions.set(this.roleStore.response().data);
        this.roleStore.reset();
      }
    });

    effect(() => {
      if (this.roleStore.createSuccess()) {
        this.openSuccessDialog();
        this.roleStore.reset();
      }
    });

    effect(() => {
      if (this.roleStore.success()) {
        const data = this.roleStore.response().data;
        this.form.patchValue(data);
        this.selectedPermissions.set(data.permissionCodes);
        this.editRoleDetails = data;
        this.roleStore.reset();
      }
    });

    effect(() => {
      if (this.roleStore.updateSuccess()) {
        this.openSuccessDialog();
        this.roleStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.roleStore.getBackOfficePermissions();

    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.breadcrumbList.set(['Roles', 'Edit role']);
        this.isEdit = true;
        this.roleStore.getBackOfficeRoleById(id);
      }
    });
  }

  private initForm(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
    });
  }

  onPermissionsChange(selectedPermissions: string[]) {
    this.selectedPermissions.set(selectedPermissions);
  }

  proceed(): void {
    const payload: IcreateBackoffice = {
      ...this.form.value,
      permissionCodes: this.selectedPermissions(),
      ...(this.editRoleDetails?.name && {
        roleId: this.editRoleDetails.id,
      }),
    };

    if (this.editRoleDetails?.name) {
      this.roleStore.updateBackOfficeRole(payload);
    } else {
      this.roleStore.createBackOfficeRole(payload);
    }
  }

  openSuccessDialog() {
    const dialogRef = this.dialog.open(SuccessModal, {
      data: {
        title: this.editRoleDetails?.name
          ? 'Role update sent for approval'
          : 'Role creation sent for approval',
        description: this.editRoleDetails?.name
          ? `You have successfully updated a role request and it’s awaiting approval.`
          : `You have successfully sent a role creation request and it’s awaiting approval.`,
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

    dialogRef.afterClosed().subscribe(() => {
      this.router.navigate(['/app/users-and-roles/home/roles']);
    });
  }
}

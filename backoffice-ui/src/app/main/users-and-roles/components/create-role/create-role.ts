import { Component, Inject } from '@angular/core';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { PermissionsComponent } from '../permissions/permissions';
import { CustomModalComponent } from '../../../../shared/components/custom-modal/custom-modal';

@Component({
  selector: 'app-create-role',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CustomInputComponent,
    CustomButtonComponent,
    PermissionsComponent,
    CustomModalComponent,
  ],
  templateUrl: './create-role.html',
  styleUrl: './create-role.scss',
})
export class CreateRole extends BaseFormComponent {
  permissions: string[] = [];
  selectedPermissions: string[] = [];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<CreateRole>,

    @Inject(MAT_DIALOG_DATA) public data: { details: any },
  ) {
    super();
    this.form = this.fb.group({
      name: ['', Validators.required],
    });
  }

  onPermissionsChange(selectedPermissions: string[]) {
    this.selectedPermissions = selectedPermissions;
  }

  close() {
    this.dialogRef.close();
  }

  proceed() {
    const request = {
      name: this.form.get('name')?.value,
      permissionCodes: this.selectedPermissions,
    };
  }
}

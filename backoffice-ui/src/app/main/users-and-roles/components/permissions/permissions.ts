import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { RemoveUnderscorePipe } from '../../../../shared/pipes/remove-underscore.pipe';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-permissions',
  imports: [CommonModule, MatCheckboxModule, RemoveUnderscorePipe],
  templateUrl: './permissions.html',
  styleUrls: ['./permissions.scss'],
})
export class PermissionsComponent {
  @Input() permissionsData: string[] = [];
  @Input() selectedPermissions: string[] = [];
  @Input() disabled!: boolean;

  @Output() permissionChange = new EventEmitter<string[]>();

  isChecked(permission: string): boolean {
    return this.selectedPermissions.includes(permission);
  }

  onCheckboxChange(permission: string, isChecked: boolean) {
    const current = this.selectedPermissions ?? [];

    if (isChecked && !current.includes(permission)) {
      this.selectedPermissions = [...current, permission];
    } else if (!isChecked) {
      this.selectedPermissions = current.filter((item) => item !== permission);
    }

    this.permissionChange.emit(this.selectedPermissions);
  }
}

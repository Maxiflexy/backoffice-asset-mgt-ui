import { inject, Injectable, signal } from '@angular/core';
import { AuthenticationService } from '../../core/services/authentication.service';

@Injectable({
  providedIn: 'root',
})
export class SecurityService {
  private readonly authService = inject(AuthenticationService);
  allAuthoritiesArray: string[] = [];

  hasAllPermissions(permissions: any[]) {
    this.allAuthoritiesArray = this.authService.getUserPermissions;
    const hasAllPermissions = permissions
      .map((p: string) => p.toLowerCase())
      .every((permission: string) => this.allAuthoritiesArray.includes(permission.toLowerCase()));

    return hasAllPermissions;
  }

  hasAtLeastOnePermission(permissions: any[]) {
    this.allAuthoritiesArray = this.authService.getUserPermissions;
    const required = permissions.map((p) => p.toLowerCase());

    return this.allAuthoritiesArray?.map((p: string) => p.toLowerCase())
      .some((permission: string) => required.includes(permission));
  }
}

import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';

@Injectable({
  providedIn: 'root',
})
export class RoleService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly backOfficeRoleUrl = `/api/v1/backoffice`;

  getBackOfficePermission() {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeRoleUrl}/role/permissions`;
    return this.http.getEncryptedWithAuth(url);
  }

  getBackOfficeRole() {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeRoleUrl}/role`;
    return this.http.getEncryptedWithAuth(url);
  }

  getBackOfficeRoleById(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeRoleUrl}/role/${id}`;
    return this.http.getEncryptedWithAuth(url);
  }

  createBackOfficeRole(request: any) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeRoleUrl}/role`;
    return this.http.postEncryptedWithAuth(url, request);
  }

  updateBackOfficeRole(request: any) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeRoleUrl}/role`;
    return this.http.putEncryptedWithAuth(url, request);
  }

  toggleBackOfficeRoleStatus(request: { id: string; enable: boolean }) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.backOfficeRoleUrl}/role/${request.id}/toggle-status?enable=${request.enable}`;
    return this.http.putEncryptedWithAuth(url, {});
  }

  deleteBackOfficeRole(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeRoleUrl}/role/${id}`;
    return this.http.deleteEncrypted(url);
  }
}

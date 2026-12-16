import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { IChangePassword } from '../../core/models/class/User-and-role.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly userUrl = `/api/v1/user`;
  private readonly backOfficeUserUrl = `/api/v1/backoffice`;

  getSelfInfo() {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.userUrl}/info`;
    return this.http.getEncryptedWithAuth(url);
  }

  getBackOfficeUser(request: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeUserUrl}/user?${request}`;
    return this.http.getEncryptedWithAuth(url);
  }

  exportBackOfficeUser(request: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeUserUrl}/user/export?${request}`;
    return this.http.getEncryptedWithAuth(url);
  }

  getBackOfficeUserById(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeUserUrl}/user/${id}`;
    return this.http.getEncryptedWithAuth(url);
  }

  inviteBackOfficeUser(request: any) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeUserUrl}/user/invite`;
    return this.http.postEncryptedWithAuth(url, request);
  }

  resendBackOfficeUserInvite(id: string) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeUserUrl}/resend-invite/${id}`;
    return this.http.getEncryptedWithAuth(url);
  }

  updateBackOfficeUser(request: any) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeUserUrl}/user`;
    return this.http.putEncryptedWithAuth(url, request);
  }

  toggleBackOfficeUserStatus(request: any) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.backOfficeUserUrl}/user/${request.id}/toggle-status?isActive=${request.isActive}`;
    return this.http.putEncryptedWithAuth(url, {});
  }

  deleteBackOfficeUser(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeUserUrl}/user/${id}`;
    return this.http.deleteEncrypted(url);
  }

  exportUser(request: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeUserUrl}/user/export?${request}`;
    return this.http.getAsBlob(url);
  }

  changePassword(request: IChangePassword) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.userUrl}/change-password`;
    return this.http.postEncryptedWithAuth(url, request);
  }
}

import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { RequestApprovalResponse } from '../../core/models/class/request-approval.model';

@Injectable({
  providedIn: 'root',
})
export class RequestApprovalService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly backofficeApprovalUrl = `/api/v1/approval-request`;

  private mapPage(response: any) {
    if (Array.isArray(response?.data?.content)) {
      response.data.content = response.data.content.map(
        (item: any) => new RequestApprovalResponse(item),
      );
    }
    return response;
  }

  getPendingRequests(request: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backofficeApprovalUrl}/pending?${request}`;
    return this.http.getEncryptedWithAuth(url).pipe(map((response) => this.mapPage(response)));
  }

  getTreatedRequests(request: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backofficeApprovalUrl}?${request}`;
    return this.http.getEncryptedWithAuth(url).pipe(map((response) => this.mapPage(response)));
  }

  getApprovalRequestById(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backofficeApprovalUrl}/${id}`;
    return this.http.getEncryptedWithAuth(url);
  }

  approveApprovalRequest(id: string) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backofficeApprovalUrl}/approve/${id}`;
    return this.http.putEncryptedWithAuth(url, {});
  }

  declineApprovalRequest(id: string, comment: string) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.backofficeApprovalUrl}/decline/${id}?comment=${comment}`;
    return this.http.putEncryptedWithAuth(url, {});
  }
}

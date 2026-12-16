import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';

@Injectable({
  providedIn: 'root',
})
export class AuditLogsService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly auditLogsUrl = `/api/v1/audit-logs`;

  getAuditLogs(request: any) {
    request = StringHelper.toUrlString(request);
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.auditLogsUrl}?${request}`;
    return this.http.getEncryptedWithAuth(url);
  }
}

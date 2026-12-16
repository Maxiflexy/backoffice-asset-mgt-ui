import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';

@Injectable({
  providedIn: 'root',
})
export class ChartOfAccountService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly chartOfAccountsUrl = `/api/v1/backoffice/chart-of-accounts`;

  getLedgerAccounts(request: any) {
    request = StringHelper.toUrlString(request);
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.chartOfAccountsUrl}?${request}`;
    return this.http.getEncryptedWithAuth(url);
  }

  getLedgerAccountById(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.chartOfAccountsUrl}/${id}`;
    return this.http.getEncryptedWithAuth(url);
  }

  getActivityMap(request: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.chartOfAccountsUrl}/activity-map?${request}`;
    return this.http.getEncryptedWithAuth(url);
  }

  getActivityMapById(id: string) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.chartOfAccountsUrl}/activity-map/${id}`;
    return this.http.getEncryptedWithAuth(url);
  }
}

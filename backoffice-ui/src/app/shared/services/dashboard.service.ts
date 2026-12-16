import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { DashboardDateRange } from '../../core/models/class/dashboard.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly http = inject(APIHelper);
  private readonly configService = inject(ConfigService);

  private readonly baseUrl = `/api/v1/backoffice/dashboard`;

  getSummary(range: Partial<DashboardDateRange>) {
    const params = StringHelper.toUrlString(StringHelper.removeEmptyProperties(range as any));
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.baseUrl}/summary?${params}`;
    return this.http.getEncryptedWithAuth(url);
  }

  getCustomerCountTrend(range: Partial<DashboardDateRange>) {
    const params = StringHelper.toUrlString(StringHelper.removeEmptyProperties(range as any));
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.baseUrl}/customer-count-trend?${params}`;
    return this.http.getEncryptedWithAuth(url);
  }
}

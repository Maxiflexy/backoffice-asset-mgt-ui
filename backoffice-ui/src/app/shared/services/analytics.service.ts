import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { AnalyticsRequest } from '../../core/models/class/analytics.model';

@Injectable({
  providedIn: 'root',
})
export class AnalyticsService {
  private readonly http = inject(APIHelper);
  private readonly configService = inject(ConfigService);

  private readonly analyticsUrl = `/api/v1/backoffice/analytics`;

  getAnalytics(request: AnalyticsRequest) {
    const params = StringHelper.toUrlString(StringHelper.removeEmptyProperties(request));
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.analyticsUrl}?${params}`;
    return this.http.getEncryptedWithAuth(url);
  }
}

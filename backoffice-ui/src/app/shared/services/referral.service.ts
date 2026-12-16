import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ReferralRequest } from '../../core/models/class/referral.model';

@Injectable({
  providedIn: 'root',
})
export class ReferralService {
  private readonly http = inject(APIHelper);
  private readonly configService = inject(ConfigService);

  private readonly baseUrl = `/api/v1/backoffice/referral`;

  getReferrals(request: ReferralRequest) {
    const params = StringHelper.toUrlString(StringHelper.removeEmptyProperties(request));
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.baseUrl}?${params}`;
    return this.http.getEncryptedWithAuth(url);
  }

  exportReferrals(request: Partial<ReferralRequest>) {
    const params = StringHelper.toUrlString(StringHelper.removeEmptyProperties(request));
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.baseUrl}/export?${params}`;
    return this.http.getAsBlob(url);
  }
}

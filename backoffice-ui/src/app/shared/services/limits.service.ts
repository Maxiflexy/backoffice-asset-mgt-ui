import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';

@Injectable({
  providedIn: 'root',
})
export class LimitsService {
  private readonly http = inject(APIHelper);
  private readonly configService = inject(ConfigService);

  private readonly baseUrl = `/api/v1/backoffice/limits`;

  getLimits() {
    const url = this.configService.ROOT_SERVICE_BASE_URL + this.baseUrl;
    return this.http.getEncryptedWithAuth(url);
  }

  setLimits(request: { limitConfigurations: { limitActivity: string; globalAmount: number; defaultAmount: number }[] }) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + this.baseUrl;
    return this.http.postEncryptedWithAuth(url, request);
  }
}

import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ITreatDisbursement } from '../../core/models/class/disbursement.model';

@Injectable({
  providedIn: 'root',
})
export class DisbursementService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly disbursementUrl = `/api/v1/backoffice/customer/disbursements`;

  getDisbursement(request: any) {
    request = StringHelper.toUrlString(StringHelper.removeEmptyProperties(request));
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.disbursementUrl}?${request}`;
    return this.http.getEncryptedWithAuth(url);
  }

  treatDisbursement(request: ITreatDisbursement) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.disbursementUrl}/treat`;
    return this.http.putEncryptedWithAuth(url, request);
  }
}

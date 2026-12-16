import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';

@Injectable({
  providedIn: 'root',
})
export class ChargesService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly chargesUrl = `/api/v1/backoffice/charges`;

  getCharges() {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.chargesUrl}`;
    return this.http.getEncryptedWithAuth(url);
  }

  createCharges(request: any) {
    const req = StringHelper.removeEmptyProperties(request);
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.chargesUrl}`;
    return this.http.postEncryptedWithAuth(url, req);
  }

  updateCharges(request: any) {
    request = StringHelper.removeEmptyProperties(request);
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.chargesUrl}`;
    return this.http.putEncryptedWithAuth(url, request);
  }

  deleteCharges(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.chargesUrl}/${id}`;
    return this.http.deleteEncrypted(url);
  }
}

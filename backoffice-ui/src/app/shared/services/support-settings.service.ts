import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import {
  UpdateSupportContact,
  UpdateSupportSocialLinks,
} from '../../core/models/class/support-settings.model';

@Injectable({
  providedIn: 'root',
})
export class SupportSettingsService {
  private readonly http = inject(APIHelper);
  private readonly configService = inject(ConfigService);

  private readonly baseUrl = `/api/v1/backoffice/support-settings`;

  getSupportSettings() {
    const url = this.configService.ROOT_SERVICE_BASE_URL + this.baseUrl;
    return this.http.getEncryptedWithAuth(url);
  }

  updateContact(request: UpdateSupportContact) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + this.baseUrl + '/contact';
    return this.http.putEncryptedWithAuth(url, request);
  }

  updateSocialLinks(request: UpdateSupportSocialLinks) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + this.baseUrl + '/social-links';
    return this.http.putEncryptedWithAuth(url, request);
  }
}

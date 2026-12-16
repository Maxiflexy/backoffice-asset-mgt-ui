import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { CustomerOnboarding } from '../../core/models/class/customer-onboarding.model';

@Injectable({
  providedIn: 'root',
})
export class CustomerOnboardingService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly customerOnboardingUrl = `/api/v1/backoffice/customer-onboarding`;

  getCustomerOnboardingList(request: any) {
    const query = StringHelper.toUrlString(this.stripEmpty(request));
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.customerOnboardingUrl}?${query}`;
    return this.http.getEncryptedWithAuth(url).pipe(
      map((response: any) => {
        if (Array.isArray(response?.data?.content)) {
          response.data.content = response.data.content.map((item: any) => new CustomerOnboarding(item));
        }
        return response;
      }),
    );
  }

  private stripEmpty(request: any): any {
    const result: any = {};
    Object.keys(request || {}).forEach((key) => {
      if (request[key] !== '' && request[key] !== null && request[key] !== undefined) {
        result[key] = request[key];
      }
    });
    return result;
  }
}

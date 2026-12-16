import { inject, Injectable, signal } from '@angular/core';
import { map } from 'rxjs';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { CustomerKyc, ITreatCustomerKyc } from '../../core/models/class/customer-kyc.model';

@Injectable({
  providedIn: 'root',
})
export class CustomerKycService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly customerKycUrl = `/api/v1/backoffice/customer-kyc`;

  // Caches the most recently fetched page(s) of KYC records so the detail
  // page (no get-by-id endpoint exists yet) can resolve a record by id
  // without a dedicated round trip whenever possible.
  private readonly cachedRecords = signal<CustomerKyc[]>([]);

  getCustomerKycList(request: any) {
    const query = StringHelper.toUrlString(this.stripEmpty(request));
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.customerKycUrl}?${query}`;
    return this.http.getEncryptedWithAuth(url).pipe(
      map((response: any) => {
        if (Array.isArray(response?.data?.content)) {
          const records = response.data.content.map((item: any) => new CustomerKyc(item));
          response.data.content = records;
          this.cachedRecords.set(records);
        }
        return response;
      }),
    );
  }

  /**
   * No GET-by-id endpoint exists for customer KYC yet. Resolves from the
   * last-fetched page's cache first; falls back to a larger fetch to try to
   * locate the record (best-effort until a real detail endpoint is available).
   */
  getCustomerKycById(id: string) {
    const cached = this.cachedRecords().find((r) => r.kycId === id || r.customerUserId === id);
    if (cached) {
      return cached;
    }
    return null;
  }

  fetchAndCacheLargePage() {
    return this.getCustomerKycList({ pageNumber: 0, pageSize: 200 });
  }

  /** Approves the customer's mandatory KYC and triggers their wallet account creation. */
  treatCustomerKyc(request: ITreatCustomerKyc, customerId: string) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.customerKycUrl}/${customerId}/treat`;
    return this.http.putEncryptedWithAuth(url, request);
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

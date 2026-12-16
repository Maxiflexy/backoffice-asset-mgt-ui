import { map } from 'rxjs';
import { FAQResponse } from '../../core/models/class/faq.model';
import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';

@Injectable({
  providedIn: 'root',
})
export class FAQService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly faqUrl = `/api/v1/backoffice/faq`;

  getFaq() {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.faqUrl}`;
    return this.http.getEncryptedWithAuth(url).pipe(
      map((response: any) => {
        if (Array.isArray(response?.data)) {
          response.data = response.data.map(
            (item: any) =>
              new FAQResponse({
                ...item,
                question: StringHelper.decodeHtmlEntities(item?.question),
                answer: StringHelper.decodeHtmlEntities(item?.answer),
              }),
          );
        }
        return response;
      }),
    );
  }

  getFaqById(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.faqUrl}/${id}`;
    return this.http.getEncryptedWithAuth(url);
  }

  createFaq(request: any) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.faqUrl}`;
    return this.http.postEncryptedWithAuth(url, request);
  }

  updateFaq(request: any) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.faqUrl}`;
    return this.http.putEncryptedWithAuth(url, request);
  }

  deleteFaq(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.faqUrl}/${id}`;
    return this.http.deleteEncrypted(url);
  }
}

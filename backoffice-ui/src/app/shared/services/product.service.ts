import { inject, Injectable, signal } from '@angular/core';
import { map, Observable, of, retry, tap } from 'rxjs';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { Product, ProductStatusAction } from '../../core/models/class/product.model';
import {
  EMPTY_PRODUCT_TEMPLATE,
  ProductTemplate,
  sanitizeProductTemplate,
} from '../../core/models/class/product-template.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly backOfficeProductUrl = `/api/v1/backoffice/products`;
  templates = signal<ProductTemplate>(EMPTY_PRODUCT_TEMPLATE);

  /**
   * `paginated: true` returns the usual { content, totalPages, ... } wrapper;
   * omitted/false returns a plain array in `data` - handle both defensively.
   */
  getProducts(request: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeProductUrl}?${request}`;
    return this.http.getEncryptedWithAuth(url).pipe(
      map((response: any) => {
        if (Array.isArray(response?.data)) {
          response.data = response.data.map((item: any) => new Product(item));
        } else if (Array.isArray(response?.data?.content)) {
          response.data.content = response.data.content.map((item: any) => new Product(item));
        }
        return response;
      }),
    );
  }

  getProductById(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeProductUrl}/${id}`;
    return this.http.getEncryptedWithAuth(url).pipe(
      map((response: any) => {
        if (response?.data) {
          response.data = new Product(response.data);
        }
        return response;
      }),
    );
  }

  createProduct(product: Product) {
    const format = StringHelper.removeEmptyProperties(product.toCreatePayload());
    const url = this.configService.ROOT_SERVICE_BASE_URL + this.backOfficeProductUrl;
    return this.http.postEncryptedWithAuth(url, format);
  }

  updateProduct(product: Product) {
    const format = StringHelper.removeEmptyProperties(product.toUpdatePayload());

    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeProductUrl}/${product.id}`;
    return this.http.putEncryptedWithAuth(url, format);
  }

  /** Both enable and disable use PUT /products/{productId}/{action}. */
  toggleProductStatus(productId: string, action: ProductStatusAction) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.backOfficeProductUrl}/${productId}/${action}`;
    return this.http.putEncryptedWithAuth(url, {});
  }

  getNavHistory(productId: string, request: any = {}) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.backOfficeProductUrl}/${productId}/nav-price?${request}`;
    return this.http.getEncryptedWithAuth(url);
  }

  uploadNav(productId: string, payload: { effectiveDate: string; unitPrice: number }) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.backOfficeProductUrl}/${productId}/nav-price`;
    return this.http.putEncryptedWithAuth(url, payload);
  }

  getTemplate() {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeProductUrl}/template`;
    // The template is assembled from the core-banking system and fails
    // intermittently - retry before surfacing an error.
    return this.http.getEncryptedWithAuth(url).pipe(retry({ count: 2, delay: 800 }));
  }

  /** True once a template with at least its category options has loaded. */
  hasTemplate(): boolean {
    return (this.templates()?.categoryClassOptions?.length ?? 0) > 0;
  }

  /**
   * Returns the cached template, fetching it (and caching it) when an earlier
   * load failed or hasn't finished - e.g. straight after a hard refresh.
   */
  ensureTemplate(): Observable<ProductTemplate> {
    if (this.hasTemplate()) {
      return of(this.templates());
    }
    return this.getTemplate().pipe(
      map((response: any) => sanitizeProductTemplate(response?.data)),
      tap((template: ProductTemplate) => this.templates.set(template)),
    );
  }
}

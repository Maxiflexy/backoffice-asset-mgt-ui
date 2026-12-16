import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ProductCategory } from '../../core/models/class/product-category.model';

@Injectable({
  providedIn: 'root',
})
export class ProductCategoryService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly backOfficeCategoryUrl = `/api/v1/backoffice/product-categories`;

  /**
   * `paginated: true` returns the usual { content, totalPages, ... } wrapper;
   * omitted/false returns a plain array in `data` - pass `paginated: true` for
   * an actual paginated table, leave it off to fetch everything for a picker.
   */
  getCategories(request: any) {
    request = StringHelper.toUrlString(request);
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeCategoryUrl}?${request}`;
    return this.http.getEncryptedWithAuth(url).pipe(
      map((response: any) => {
        if (Array.isArray(response?.data)) {
          response.data = response.data.map((item: any) => new ProductCategory(item));
        } else if (Array.isArray(response?.data?.content)) {
          response.data.content = response.data.content.map((item: any) => new ProductCategory(item));
        }
        return response;
      }),
    );
  }

  getCategoryById(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeCategoryUrl}/${id}`;
    return this.http.getEncryptedWithAuth(url).pipe(
      map((response: any) => {
        if (response?.data) {
          response.data = new ProductCategory(response.data);
        }
        return response;
      }),
    );
  }

  createCategory(category: ProductCategory) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + this.backOfficeCategoryUrl;
    return this.http.postEncryptedWithAuth(url, category.toCreatePayload());
  }

  updateCategory(category: ProductCategory) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeCategoryUrl}/${category.id}`;
    return this.http.putEncryptedWithAuth(url, category.toUpdatePayload());
  }
}

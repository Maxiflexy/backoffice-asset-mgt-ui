import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ApiResponse } from '../../core/api/api-response';
import { PagedResult } from '../../core/api/paged-result.model';
import {
  Banner,
  BannerFormRequest,
  BannerListRequest,
  CampaignStatusAction,
  CreateBannerRequest,
  UpdateBannerRequest,
} from '../../core/models/class/banner.model';

@Injectable({
  providedIn: 'root',
})
export class BannerService {
  private readonly http = inject(APIHelper);
  private readonly configService = inject(ConfigService);

  private readonly campaignUrl = `/api/v1/campaigns`;

  getBanners(request: BannerListRequest): Observable<ApiResponse<PagedResult<Banner>>> {
    const params = StringHelper.toUrlString(StringHelper.removeEmptyProperties(request));
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.campaignUrl}?${params}`;

    return this.http.getEncryptedWithAuth(url);
  }
  getBannerById(id: string): Observable<ApiResponse<Banner>> {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.campaignUrl}/${id}`;

    return this.http.getEncryptedWithAuth(url);
  }

  createBanner(request: CreateBannerRequest): Observable<ApiResponse<Banner>> {
    const url = this.configService.ROOT_SERVICE_BASE_URL + this.campaignUrl;

    return this.http
      .postAsForm(url, this.buildFormData(request))
      .pipe(map((response: any) => this.toBannerResponse(response)));
  }

  /** Both enable and disable use PUT /campaigns/{campaignId}/{action}. */
  toggleBannerStatus(campaignId: string, action: CampaignStatusAction) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.campaignUrl}/${campaignId}/${action}`;
    return this.http.putEncryptedWithAuth(url, {});
  }

  /** `PUT /campaigns` takes the campaign id inside the multipart `campaign` part. */
  updateBanner(request: UpdateBannerRequest): Observable<ApiResponse<Banner>> {
    const url = this.configService.ROOT_SERVICE_BASE_URL + this.campaignUrl;

    return this.http
      .putAsForm(url, this.buildFormData(request, request.campaignId))
      .pipe(map((response: any) => this.toBannerResponse(response)));
  }

  deleteBanner(id: string): Observable<ApiResponse<void>> {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.campaignUrl}/${id}`;

    return this.http._delete(url).pipe(
      map((response: any) => {
        const result = new ApiResponse<void>();
        result.success = response?.success ?? true;
        result.message = response?.message;
        return result;
      }),
    );
  }

  /**
   * The campaign gateway wraps the campaign service envelope, so the payload can
   * sit one or two `data` levels deep. Unwrap until a page or a campaign is reached.
   */
  private unwrapBody(response: any): any {
    let body = response?.data ?? response;

    for (
      let depth = 0;
      depth < 5 && body && typeof body === 'object' && !Array.isArray(body);
      depth++
    ) {
      const isPage = 'content' in body || 'items' in body;
      const isCampaign = 'campaignId' in body || 'title' in body;

      if (isPage || isCampaign || body.data === undefined) {
        break;
      }
      body = body.data;
    }

    return body;
  }

  private toBannerResponse(response: any): ApiResponse<Banner> {
    const body = this.unwrapBody(response);
    const result = new ApiResponse<Banner>();
    result.success = response?.success ?? true;
    result.message = response?.message;
    result.data = body ? new Banner(body) : null!;
    return result;
  }

  private buildFormData(request: BannerFormRequest, campaignId?: string): FormData {
    const formData = new FormData();
    const campaign: Record<string, any> = {
      title: request.title,
      subtitle: request.subtitle ?? '',
      campaignType: 'BANNER',
      linkUrl: request.linkUrl ?? '',
      startDate: request.startDate,
      endDate: request.endDate,
      enabled: request.enabled,
      userGroupIds: request.userGroupIds ?? [],
    };

    if (campaignId) {
      campaign['campaignId'] = campaignId;
    }

    formData.append('campaign', new Blob([JSON.stringify(campaign)], { type: 'application/json' }));

    if (request.webImage) {
      formData.append('webImage', request.webImage, request.webImage.name);
    }
    if (request.mobileImage) {
      formData.append('mobileImage', request.mobileImage, request.mobileImage.name);
    }

    return formData;
  }
}

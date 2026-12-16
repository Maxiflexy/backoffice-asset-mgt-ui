import { inject, Injectable } from '@angular/core';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import {
  CreatePushNotificationRequest,
  PushNotificationFilterRequest,
} from '../../core/models/class/push-notification.model';

@Injectable({
  providedIn: 'root',
})
export class PushNotificationService {
  private readonly http = inject(APIHelper);
  private readonly configService = inject(ConfigService);

  private readonly baseUrl = `/api/v1/backoffice/notifications`;

  getNotifications(request: PushNotificationFilterRequest) {
    const params = StringHelper.toUrlString(StringHelper.removeEmptyProperties(request));
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.baseUrl}?${params}`;
    return this.http.getEncryptedWithAuth(url);
  }

  getNotificationById(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.baseUrl}/${id}`;
    return this.http.getEncryptedWithAuth(url);
  }

  createNotification(request: CreatePushNotificationRequest) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.baseUrl}`;
    return this.http.postEncryptedWithAuth(url, request);
  }

  exportNotifications(request?: Partial<PushNotificationFilterRequest>) {
    const params = StringHelper.toUrlString(StringHelper.removeEmptyProperties(request ?? {}));
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.baseUrl}/export?${params}`;
    return this.http.getAsBlob(url);
  }
}

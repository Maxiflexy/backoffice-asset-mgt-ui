import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { catchError, of } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ConfigService {
  public ROOT_SERVICE_BASE_URL!: string;
  public appTimeout!: number;
  public clientName!: string;
  public supportEmail!: string;
  public socialLinkTwitter!: string;
  public socialLinkInstagram!: string;
  public socialLinkLinkedIn!: string;
  public socialLinkFacebook!: string;
  public socialLinkWhatsApp!: string;

  constructor(private http: HttpClient) {}

  public load(): Promise<boolean> {
    const configFile = environment.production
      ? 'config/runtime-config.json'
      : 'config/config.development.json';

    return firstValueFrom(
      this.http.get<any>(configFile).pipe(catchError(() => of(null))),
    ).then((config) => {
      this.applyConfig(config);
      this.setStaticValues();
      return true;
    });
  }

  private applyConfig(config: any): void {
    this.ROOT_SERVICE_BASE_URL =
      config?.baseUrl || environment.baseUrl;
    this.appTimeout = config?.appTimeout ?? 300;
    this.clientName = config?.clientName || '';
    this.supportEmail = config?.supportEmail || '';
    this.socialLinkTwitter = config?.socialLinkTwitter || '';
    this.socialLinkInstagram = config?.socialLinkInstagram || '';
    this.socialLinkLinkedIn = config?.socialLinkLinkedIn || '';
    this.socialLinkFacebook = config?.socialLinkFacebook || '';
    this.socialLinkWhatsApp = config?.socialLinkWhatsApp || '';
  }

  public static ROOT_SERVICE_BASE_URL: string;
  public static appTimeout: number;
  public static clientName: string;
  public static supportEmail: string;
  public static socialLinkTwitter: string;
  public static socialLinkInstagram: string;
  public static socialLinkLinkedIn: string;
  public static socialLinkFacebook: string;
  public static socialLinkWhatsApp: string;

  private setStaticValues(): void {
    ConfigService.ROOT_SERVICE_BASE_URL = this.ROOT_SERVICE_BASE_URL;
    ConfigService.appTimeout = this.appTimeout;
    ConfigService.clientName = this.clientName;
    ConfigService.supportEmail = this.supportEmail;
    ConfigService.socialLinkTwitter = this.socialLinkTwitter;
    ConfigService.socialLinkInstagram = this.socialLinkInstagram;
    ConfigService.socialLinkLinkedIn = this.socialLinkLinkedIn;
    ConfigService.socialLinkFacebook = this.socialLinkFacebook;
    ConfigService.socialLinkWhatsApp = this.socialLinkWhatsApp;
  }
}

import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { StorageKeys } from '../auth/storage-keys';
import { CookieService } from 'ngx-cookie-service';
import { GetSelfInfoResponse, LoginResponse } from '../models/login-response.model';
import { ConfigService } from '../../config.service';
import { APIHelper } from '../helpers/api-helpers';
import { StringHelper } from '../helpers/strings-helper';
import { MatDialog } from '@angular/material/dialog';
import { IdleService } from '../../shared/services/idle.service';
import { User } from '../models/user.model';
import {
  ICompleteOnboardingRequest,
  ILoginRequest,
  IResetForgotPasswordRequest,
  IValidateForgotPasswordOTPRequest,
} from '../models/interface/onboarding.interface';
import { EncryptionUtils } from '../helpers/encryption-helper';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  timeoutInterval: any;

  backOfficeOnboardingUrl = '/api/v1/onboarding';
  backOfficeAuthUrl = '/api/v1/auth';

  user!: User;
  private readonly _currentUser = signal<GetSelfInfoResponse | null>(null);
  readonly currentUser = this._currentUser.asReadonly();


  private readonly _userAuthorities = signal<string[]>([]);
  readonly userAuthorities = this._userAuthorities.asReadonly();

  constructor(
    private router: Router,
    private http: APIHelper,
    private cookieService: CookieService,
    private configService: ConfigService,
    private idle: IdleService,
    private dialog: MatDialog,
  ) {
    const stored = localStorage.getItem('currentUser');

    if (stored) {
      try {
        this._currentUser.set(JSON.parse(stored));
      } catch {
        localStorage.removeItem('currentUser');
      }
    }
  }

  get getUserPermissions(): string[] {
    const permission = this.getDecodedPermission();
    let permissions: string[] = [];
    if (permission && typeof permission === 'string') {
      permissions = permission
        .split(' ')
        .map((p: string) => p.trim())
        .filter((p: string) => !!p);
    } else {
      permissions = permission;
    }
    return permissions;
  }

  public getDecodedPermission(permission?: string): any {
    if (permission) {
      return StringHelper.decodePermissions(permission);
    } else {
      permission = this.cookieService.get(StorageKeys.permissions);
      if (permission) {
        return StringHelper.decodePermissions(this.cookieService.get(StorageKeys.permissions));
      } else {
        return permission;
      }
    }
  }

  login(request: ILoginRequest) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeAuthUrl}/sign-in`;
    return this.http.postEncrypted(url, request);
  }

  completeOnboarding(request: ICompleteOnboardingRequest) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeOnboardingUrl}/activate`;
    return this.http.postEncrypted(url, request);
  }

  initiateForgotPassword(request: { email: string }) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.backOfficeAuthUrl}/initiate-forgot-password`;
    return this.http.postEncrypted(url, request);
  }

  validateForgotPasswordOTP(request: IValidateForgotPasswordOTPRequest) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.backOfficeAuthUrl}/validate-reset-code/${request.email}?verificationCode=${request.verificationCode}`;
    return this.http.getEncrypted(url);
  }

  resetForgotPassword(request: IResetForgotPasswordRequest) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeAuthUrl}/reset-password`;
    return this.http.postEncrypted(url, request);
  }

  setup2FA() {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `/api/v1/backoffice/2fa/setup`;
    return this.http.getEncryptedWithAuth(url);
  }

  completeSetup2FA(request: { secret: string; code: number }) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `/api/v1/backoffice/2fa/complete-setup`;
    return this.http.postEncryptedWithAuth(url, request);
  }

  toggle2FA(enabled: boolean) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `/api/v1/backoffice/2fa/toggle?enabled=${enabled}`;
    return this.http.putEncryptedWithAuth(url, {});
  }

  updateTwoFaStatus(enabled: boolean) {
    const user = this._currentUser();
    if (user) {
      const updated = { ...user, isTwoFaEnabled: enabled };
      localStorage.setItem('currentUser', JSON.stringify(updated));
      this._currentUser.set(updated);
    }
  }

  twoFaSignIn(request: { reference: string; code: number }) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeAuthUrl}/2fa-sign-in`;
    return this.http.postEncrypted(url, request);
  }

  twoFaSetupSignIn(request: { reference: string; code: number }) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeAuthUrl}/2fa-setup-sign-in`;
    return this.http.postEncrypted(url, request);
  }

  initiate2FaReset(email: string) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.backOfficeAuthUrl}/initiate-2fa-reset/${encodeURIComponent(email)}`;
    return this.http.postEncrypted(url, {});
  }

  validate2FaResetCode(email: string, verificationCode: string) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.backOfficeAuthUrl}/validate-2fa-reset-code/${encodeURIComponent(email)}` +
      `?verificationCode=${encodeURIComponent(verificationCode)}`;
    return this.http.getEncrypted(url);
  }

  complete2FaReset(request: {
    email: string;
    verificationCode: string;
    secret: string;
    code: number;
  }) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.backOfficeAuthUrl}/complete-2fa-reset`;
    return this.http.postEncrypted(url, request);
  }

  fetchAuthorities(permissions: string) {
    const decodedPermission = this.getDecodedPermission(permissions);
    this._userAuthorities.set(decodedPermission);
  }

  savePermissionsToCookie = (permissions: string[], cookieServicce: CookieService) => {
    const value = StringHelper.encodePermissions(permissions);
    const signature = EncryptionUtils.sign(value);
    const encodedPermission = `${value}.${signature}`;
    cookieServicce.set(StorageKeys.permissions, encodedPermission, undefined, '/');
    this.fetchAuthorities(encodedPermission);
  };

  storeAccessToken(loginResponse: LoginResponse) {
    const decodedJWT = StringHelper.decodeJWT(loginResponse.accessToken);
    // path '/' so the cookie can be removed from anywhere on logout - without
    // it the cookie is scoped to the current route and deleteAll() misses it.
    this.cookieService.set(
      StorageKeys.token,
      loginResponse.accessToken,
      new Date(decodedJWT.exp * 1000),
      '/',
    );
  }

  storeUserInLocalStorage(user: GetSelfInfoResponse) {
    delete user.permissions;
    localStorage.setItem('currentUser', JSON.stringify(user));
    this._currentUser.set(user);
  }

  /**
   * If the user has an access token and the expiry date is at least 5 minutes from now, return true
   * @returns A boolean value.
   */
  _isAuthorized() {
    //check if access token and expiry date is at least 5 minutes from now
    const user = JSON.parse(this.cookieService.get(StorageKeys.token) || '{}');
    //calculate the time difference between now and the expiry date
    const now = new Date();
    const expiryDate: any = new Date(now.getTime() + user?.expires_in * 1000);
    const timeDifference = expiryDate - now.getTime();
    if (user?.accessToken && user?.expires_in && timeDifference > 5 * 60 * 1000) {
      return true;
    }
    return false;
  }

  public getDecodedToken(token?: string): any {
    if (token) {
      return StringHelper.decodeJWT(token);
    } else {
      token = this.cookieService.get(StorageKeys.token)!;
      if (token) {
        return StringHelper.decodeJWT(this.cookieService.get(StorageKeys.token)!);
      } else {
        return token;
      }
    }
  }

  isLoggedIn(): boolean {
    const userToken = this.cookieService.get(StorageKeys.token);

    if (!userToken) {
      return false;
    }

    try {
      const decodedJWT = StringHelper.decodeJWT(userToken);
      // JWT exp is in seconds; Date.now() is in milliseconds
      return Date.now() < decodedJWT.exp * 1000;
    } catch {
      // Invalid or malformed token
      return false;
    }
  }
  
  logout() {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.backOfficeAuthUrl}/logout`;
    return this.http.postEncryptedWithAuth(url, {});
  }

  clearSession() {
    localStorage.removeItem('currentUser');
    this.cookieService.deleteAll();
    this.idle.stopWatching();
    this._currentUser.set(null);

    if (this.timeoutInterval) {
      clearTimeout(this.timeoutInterval);
      this.timeoutInterval = null;
    }
    this.dialog.closeAll();
  }
}

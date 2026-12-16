import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { inject, Injectable, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { catchError, from, map, Observable, switchMap, throwError } from 'rxjs';
import { EncryptionUtils } from './encryption-helper';
import { StorageKeys } from '../auth/storage-keys';
import { ConfigService } from '../../config.service';
import { LocalStorageService } from '../../shared/services/local-storage.service';

@Injectable()
export class APIHelper {
  httpOptionsLogin = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      Accept: 'application/json',
    }),
  };

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      Accept: 'application/json',
    }),
  };

  httpOptionsForm = {
    headers: new HttpHeaders(),
  };

  constructor(
    private http: HttpClient,
    private router: Router,
    private cookieService: CookieService,
    private localStorage: LocalStorageService,
  ) {}

  private buildRequestHeaders(): void {
    const token = this.cookieService.get(StorageKeys.token);

    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Accept: 'application/json',
    });

    if (token != null && token !== undefined) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    this.httpOptions.headers = headers;
  }

  private buildRequestHeadersForForm(): void {
    const token = this.cookieService.get(StorageKeys.token);
    let headers = new HttpHeaders({
      // 'Content-Type':'multipart/form-data',
    });
    if (token != null && token !== undefined) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    this.httpOptionsForm.headers = headers;
  }

  getRsaKey() {
    const url = ConfigService.ROOT_SERVICE_BASE_URL + '/api/v1/sra';
    return this.http.get<any>(url, { observe: 'response' });
  }

  private getEncryptionKeys(): Observable<{ rsaKey: string; asqKey: string }> {
    return this.getRsaKey().pipe(
      map((response) => {
        const rsaKey = response.headers?.get('sra');
        const asqKey = response.headers?.get('asq');

        if (!rsaKey) {
          throw new Error('RSA key not found in headers');
        }

        if (!asqKey) {
          throw new Error('ASQ key not found in headers');
        }

        return { rsaKey, asqKey };
      }),
    );
  }

  // **************************
  // POST REquest
  // **************************

  private postEncryptedRequest(url: string, request: any, useAuth: boolean): Observable<any> {
    if (useAuth) {
      this.buildRequestHeaders();
    }

    return this.getEncryptionKeys().pipe(
      switchMap(({ rsaKey, asqKey }) => {
        const jsonString = JSON.stringify(request);
        const escapedJsonString = JSON.stringify(jsonString);

        return from(
          EncryptionUtils.generateEncryptedRequest(escapedJsonString, rsaKey, asqKey),
        ).pipe(
          switchMap((body) =>
            this.http.post(url, body, useAuth ? this.httpOptions : this.httpOptionsLogin),
          ),
          switchMap((response: any) => {
            if (!response?.body || !response?.key) {
              throw new Error('Invalid response format');
            }

            return from(
              EncryptionUtils.decryptEncryptedBody(response.body, response.key, rsaKey, asqKey),
            );
          }),
          catchError((error) => this.handleEncryptionError(error, rsaKey, asqKey)),
        );
      }),
    );
  }

  // Public methods now call the reusable private method
  postEncrypted(url: string, request: any): Observable<any> {
    return this.postEncryptedRequest(url, request, false);
  }

  postEncryptedWithAuth(url: string, request: any): Observable<any> {
    return this.postEncryptedRequest(url, request, true);
  }

  postEncryptedAsBlob(url: string, request: any): Observable<any> {
    this.buildRequestHeaders();

    return this.getEncryptionKeys().pipe(
      switchMap(({ rsaKey, asqKey }) => {
        const jsonString = JSON.stringify(request);
        const escapedJsonString = JSON.stringify(jsonString);

        return from(
          EncryptionUtils.generateEncryptedRequest(escapedJsonString, rsaKey, asqKey),
        ).pipe(
          switchMap((body) =>
            this.http.post(url, body, {
              observe: 'response',
              responseType: 'blob',
              ...this.httpOptions,
            }),
          ),
          catchError((error) => this.handleEncryptionError(error, rsaKey, asqKey)),
        );
      }),
    );
  }

  postEncryptedBlob(url: string, request: any): Observable<any> {
    return this.postEncryptedAsBlob(url, request);
  }

  // **************************
  // GET Request
  // **************************

  private getEncryptedRequest(url: string, useAuth: boolean): Observable<any> {
    if (useAuth) {
      this.buildRequestHeaders();
    }

    return this.getEncryptionKeys().pipe(
      switchMap(({ rsaKey, asqKey }) => {
        return this.http.get(url, useAuth ? this.httpOptions : this.httpOptionsLogin).pipe(
          switchMap((response) => {
            const responseJson = response as any;

            if (!responseJson?.body || !responseJson?.key) {
              console.error('Invalid response format');
              return throwError(() => new Error('Invalid response format'));
            }

            return from(
              EncryptionUtils.decryptEncryptedBody(
                responseJson.body,
                responseJson.key,
                rsaKey,
                asqKey,
              ),
            );
          }),
          catchError((error) => this.handleEncryptionError(error, rsaKey, asqKey)),
        );
      }),
    );
  }

  getEncrypted(url: string): Observable<any> {
    return this.getEncryptedRequest(url, false);
  }

  getEncryptedWithAuth(url: string): Observable<any> {
    return this.getEncryptedRequest(url, true);
  }

  // **************************
  // PUT Request
  // **************************

  private putEncryptedRequest(url: string, request: any, useAuth: boolean): Observable<any> {
    if (useAuth) {
      this.buildRequestHeaders();
    }

    return this.getEncryptionKeys().pipe(
      switchMap(({ rsaKey, asqKey }) => {
        const jsonString = JSON.stringify(request);
        const escapedJsonString = JSON.stringify(jsonString);

        return from(
          EncryptionUtils.generateEncryptedRequest(escapedJsonString, rsaKey, asqKey),
        ).pipe(
          switchMap((body) =>
            this.http.put(url, body, useAuth ? this.httpOptions : this.httpOptionsLogin),
          ),
          switchMap((response) => {
            const responseJson = response as any;

            if (!responseJson?.body || !responseJson?.key) {
              console.error('Invalid response format');
              return throwError(() => new Error('Invalid response format'));
            }

            return from(
              EncryptionUtils.decryptEncryptedBody(
                responseJson.body,
                responseJson.key,
                rsaKey,
                asqKey,
              ),
            );
          }),
          catchError((error) => this.handleEncryptionError(error, rsaKey, asqKey)),
        );
      }),
    );
  }

  putEncryptedWithAuth(url: string, request: any): Observable<any> {
    return this.putEncryptedRequest(url, request, true);
  }

  // **************************
  // PATCH Request
  // **************************

  private patchEncryptedRequest(url: string, request: any, useAuth: boolean): Observable<any> {
    if (useAuth) {
      this.buildRequestHeaders();
    }

    return this.getEncryptionKeys().pipe(
      switchMap(({ rsaKey, asqKey }) => {
        const jsonString = JSON.stringify(request);
        const escapedJsonString = JSON.stringify(jsonString);

        return from(
          EncryptionUtils.generateEncryptedRequest(escapedJsonString, rsaKey, asqKey),
        ).pipe(
          switchMap((body) =>
            this.http.patch(url, body, useAuth ? this.httpOptions : this.httpOptionsLogin),
          ),
          switchMap((response) => {
            const responseJson = response as any;

            if (!responseJson?.body || !responseJson?.key) {
              console.error('Invalid response format');
              return throwError(() => new Error('Invalid response format'));
            }

            return from(
              EncryptionUtils.decryptEncryptedBody(
                responseJson.body,
                responseJson.key,
                rsaKey,
                asqKey,
              ),
            );
          }),
          catchError((error) => this.handleEncryptionError(error, rsaKey, asqKey)),
        );
      }),
    );
  }

  patchEncryptedWithAuth(url: string, request: any): Observable<any> {
    return this.patchEncryptedRequest(url, request, true);
  }

  // **************************
  // DELETE Request
  // **************************

  private deleteEncryptedRequest(url: string, useAuth: boolean): Observable<any> {
    if (useAuth) {
      this.buildRequestHeaders();
    }

    return this.getEncryptionKeys().pipe(
      switchMap(({ rsaKey, asqKey }) => {
        return this.http.delete(url, useAuth ? this.httpOptions : this.httpOptionsLogin).pipe(
          switchMap((response) => {
            const responseJson = response as any;

            if (!responseJson?.body || !responseJson?.key) {
              console.error('Invalid response format');
              return throwError(() => new Error('Invalid response format'));
            }

            return from(
              EncryptionUtils.decryptEncryptedBody(
                responseJson.body,
                responseJson.key,
                rsaKey,
                asqKey,
              ),
            );
          }),
          catchError((error) => this.handleEncryptionError(error, rsaKey, asqKey)),
        );
      }),
    );
  }

  deleteEncrypted(url: string): Observable<any> {
    return this.deleteEncryptedRequest(url, true);
  }

  // **************************
  // GET BLOB Request
  // **************************
  getEncryptedBlobRequest(url: string, useAuth: boolean): Observable<any> {
    if (useAuth) {
      this.buildRequestHeaders();
    }

    return this.getEncryptionKeys().pipe(
      switchMap(({ rsaKey, asqKey }) => {
        return this.http
          .get(url, {
            observe: 'response',
            responseType: 'blob',
            ...(useAuth ? this.httpOptions : this.httpOptionsLogin),
          })
          .pipe(
            switchMap((response) => {
              const responseJson = response as any;

              if (!responseJson?.body || !responseJson?.key) {
                console.error('Invalid response format');
                return throwError(() => new Error('Invalid response format'));
              }

              return from(
                EncryptionUtils.decryptEncryptedBody(
                  responseJson.body,
                  responseJson.key,
                  rsaKey,
                  asqKey,
                ),
              );
            }),
            catchError((error) => this.handleEncryptionError(error, rsaKey, asqKey)),
          );
      }),
    );
  }

  getEncryptedBlob(url: string): Observable<any> {
    return this.getEncryptedBlobRequest(url, true);
  }

  // Handles decryption in case of errors
  private handleEncryptionError(error: any, rsaKey: string, asqKey: string): Observable<never> {
    console.error('Request failed:', error);

    if (error.error?.body && error.error?.key) {
      return from(
        EncryptionUtils.decryptEncryptedBody(error.error.body, error.error.key, rsaKey, asqKey),
      ).pipe(
        switchMap((decryptedError) => {
          // console.log(decryptedError);
          return throwError(() => decryptedError);
        }),
      );
    } else {
      return throwError(() => error.error);
    }
  }

  public decryptEncryptedPayload(err: any): Observable<any> {
    return this.getEncryptionKeys().pipe(
      switchMap(({ rsaKey, asqKey }) => {
        if (!rsaKey) {
          console.error('RSA key not found in headers');
          return throwError(() => new Error('RSA key not found in headers'));
        }

        return from(
          EncryptionUtils.decryptEncryptedBody(err.error.body, err.error.key, rsaKey, asqKey),
        );
      }),
    );
  }

  get(url: string): Observable<any> {
    this.buildRequestHeaders();
    return this.http.get<any>(url, this.httpOptions);
  }

  getNoAuth(url: string): Observable<any> {
    let headers = new HttpHeaders({
      Accept: 'application/json',
    });

    return this.http.get<any>(url, { headers });
  }

  post(url: string, request: any): Observable<any> {
    return this.http.post<any>(url, JSON.stringify(request), this.httpOptionsLogin);
  }

  postWithAuth(url: string, request: any): Observable<any> {
    this.buildRequestHeaders();
    return this.http.post<any>(url, JSON.stringify(request), this.httpOptions);
  }

  delete(url: string, request: any): Observable<any> {
    this.buildRequestHeaders();
    return this.http.post<any>(url, JSON.stringify(request), this.httpOptions);
  }

  put(url: string, request: any): Observable<any> {
    this.buildRequestHeaders();
    return this.http.put<any>(url, JSON.stringify(request), this.httpOptions);
  }

  patch(url: string, request: any): Observable<any> {
    return this.http.patch<any>(url, JSON.stringify(request), this.httpOptions);
  }

  patchWithAuth(url: string, request: any): Observable<any> {
    this.buildRequestHeaders();
    return this.http.patch<any>(url, JSON.stringify(request), this.httpOptions);
  }

  _delete(url: string): Observable<any> {
    this.buildRequestHeaders();
    return this.http.delete<any>(url, this.httpOptions);
  }

  postAsForm(url: string, request: any): Observable<any> {
    this.buildRequestHeadersForForm();
    return this.http.post<any>(url, request, this.httpOptionsForm);
  }

  patchAsForm(url: string, request: any): Observable<any> {
    this.buildRequestHeadersForForm();
    return this.http.patch<any>(url, request, this.httpOptionsForm);
  }

  putAsForm(url: string, request: any): Observable<any> {
    this.buildRequestHeadersForForm();
    return this.http.put<any>(url, request, this.httpOptionsForm);
  }

  public postAsFormDataForPromise(url: string, data: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const xhr: XMLHttpRequest = new XMLHttpRequest();

      const token = this.cookieService.get('accessToken');

      xhr.onreadystatechange = () => {
        if (xhr.readyState === 4) {
          if (xhr.status === 200) {
            resolve(JSON.parse(xhr.response));
          } else {
            reject(JSON.parse(xhr.response));
          }
        }
      };

      xhr.open('POST', url, true);
      if (token != null && token !== undefined) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }
      const formData = new FormData();
      if (data) {
        const dataKeys = Object.keys(data);
        dataKeys.forEach((key) => {
          if (data[key] instanceof File) {
            formData.append(key, data[key], data[key].name);
          } else {
            formData.append(key, data[key]);
          }
        });
      }

      xhr.send(formData);
    });
  }

  public getAsBlob(url: string): Observable<any> {
    this.buildRequestHeaders();
    return this.http.get(url, {
      observe: 'response',
      responseType: 'blob',
      ...this.httpOptions,
    });
  }

  public postAsBlob(url: string): Observable<any> {
    this.buildRequestHeaders();
    return this.http.post(url, {
      observe: 'response',
      responseType: 'blob',
      ...this.httpOptions,
    });
  }

  public static getFileName(response: HttpResponse<Blob>) {
    const contentDisposition: string | null = response.headers.get('Content-Disposition');
    let filename: string = '';

    if (contentDisposition) {
      const filenameRegex: RegExpMatchArray | null = contentDisposition.match(
        /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/,
      );
      filename = filenameRegex ? filenameRegex[1].replace(/['"]/g, '') : '';
    }
    return filename;
  }

  public getAsBlobForPromise(url: string): Promise<any> {
    this.buildRequestHeaders();
    return new Promise((resolve, reject) => {
      this.http.get(url, { responseType: 'blob' }).subscribe(
        (response) => {
          const responseBlob = response;
          resolve(responseBlob);
        },
        (error) => {
          if (typeof error.json === 'function') {
            const errorJson = error.json();
            reject(errorJson);
          } else reject(error);
        },
      );
    });
  }

  public blobToString(blob: Blob): string {
    const url = APIHelper.blobToUrl(blob);
    const xhr: XMLHttpRequest = new XMLHttpRequest();
    xhr.open('GET', url, false);
    xhr.send();
    URL.revokeObjectURL(url);
    return xhr.responseText;
  }

  public static blobToUrl(blob: Blob): string {
    const urlCreator = window.URL || window.webkitURL;
    const blobUrl = urlCreator.createObjectURL(blob);
    return blobUrl;
  }
}

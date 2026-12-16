import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { RouteService } from '../../shared/services/route.service';
import { AuthenticationService } from '../services/authentication.service';
import { APIHelper } from '../helpers/api-helpers';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../helpers/strings-helper';
import { SNACKBAR_CLASSE } from '../constants/snackbar.constant';

/** Shared across requests so an outage produces one toast, not one per call. */
let lastNetworkErrorAt = 0;
const NETWORK_ERROR_COOLDOWN_MS = 15000;

export const ErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const route: RouteService = inject(RouteService);
  const authService = inject(AuthenticationService);
  const apiHelper = inject(APIHelper);
  const snackBar = inject(SnackBarService);


  return next(req).pipe(
    catchError((err: any) => {
      if (err instanceof HttpErrorResponse) {
        if (err.status === 0) {
          // Network failure / API unreachable - every list would otherwise just
          // fall back to its empty state with no explanation.
          const now = Date.now();
          if (now - lastNetworkErrorAt > NETWORK_ERROR_COOLDOWN_MS) {
            lastNetworkErrorAt = now;
            snackBar.openSnackBar(
              'We can’t reach the server right now. Please check your connection and try again shortly.',
              SNACKBAR_CLASSE.ERROR,
            );
          }
        }

        // Only a rejected *authenticated* request means the session is gone. Sign-in and 2FA
        // calls carry no token and return 401 for a wrong password/code: reloading the page there
        // threw the user back to the login form instead of letting them retry.
        if (err.status === 401 && req.headers.has('Authorization')) {
          authService.clearSession();
          window.location.href = '/login';
        }

        if (err.status === 403) {

          apiHelper.decryptEncryptedPayload(err).subscribe((res) => {
            const errorMessage = StringHelper.getErrorMessage(res);
            snackBar.openSnackBar(errorMessage, SNACKBAR_CLASSE.ERROR);
          });

          const previousUrl = route.getPreviousRoute();

          if (previousUrl) {
            router.navigateByUrl(previousUrl);
          }
        }
      } else {
        console.error(err);
      }

      const error = err || err.title || err.error.message || err.statusText;
      return throwError(() => error);
    }),
  );
};

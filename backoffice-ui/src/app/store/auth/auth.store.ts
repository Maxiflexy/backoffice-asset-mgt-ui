import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { AuthenticationService } from '../../core/services/authentication.service';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { initialState } from './auth.state';
import {
  IResetForgotPasswordRequest,
  IValidateForgotPasswordOTPRequest,
} from '../../core/models/interface/onboarding.interface';
import { Router } from '@angular/router';
import { ApiResponse } from '../../core/api/api-response';
import { CookieService } from 'ngx-cookie-service';
import { UserService } from '../../shared/services/user.service';
import { GetSelfInfoResponse, LoginResponse } from '../../core/models/login-response.model';

/** Mirrors the backend's TWO_FA_MAX_ATTEMPTS: after this many wrong codes the reference is dropped. */
const TWO_FA_MAX_ATTEMPTS = 5;

export const AuthStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      router = inject(Router),
      authService = inject(AuthenticationService),
      userService = inject(UserService),
      cookieService = inject(CookieService),
      snackBar = inject(SnackBarService),
    ) => {
      const startLoading = () =>
        patchState(store, {
          loading: true,
          error: null,
        });

      const stopLoading = () =>
        patchState(store, {
          loading: false,
        });

      const handleSuccess = () => {
        patchState(store, {
          loading: false,
          success: true,
        });
      };

      const handleError = (err: unknown) => {
        const error = StringHelper.getErrorMessage(err as any);

        snackBar.openSnackBar(StringHelper.toTitleCase(error), 'error-snackbar');

        patchState(store, initialState);
      };

      return {
        completeOnboarding: rxMethod<any>(
          pipe(
            tap(startLoading),

            switchMap((request) =>
              authService.completeOnboarding(request).pipe(
                tapResponse({
                  next: (response) => {
                    patchState(store, {
                      loading: false,
                      success: true,
                      onboardingResponse: response,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        initiateForgotPassword: rxMethod<any>(
          pipe(
            tap(() =>
              patchState(store, {
                initiatingForgotPassword: true,
                error: null,
              }),
            ),
            switchMap((request) =>
              authService.initiateForgotPassword(request).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      initiatingForgotPassword: false,
                      initiateForgotPasswordSuccess: true,
                      response: response,
                    });
                    snackBar.openSnackBar(response.description, 'success-snackbar');
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        validateForgotPasswordOTP: rxMethod<any>(
          pipe(
            tap(startLoading),
            switchMap((request: IValidateForgotPasswordOTPRequest) =>
              authService.validateForgotPasswordOTP(request).pipe(
                tapResponse({
                  next: (response) => {
                    patchState(store, {
                      loading: false,
                      success: true,
                      response: response,
                    });
                    snackBar.openSnackBar('OTP verified successfully', 'success-snackbar');
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        resetForgotPassword: rxMethod<any>(
          pipe(
            tap(startLoading),
            switchMap((request: IResetForgotPasswordRequest) =>
              authService.resetForgotPassword(request).pipe(
                tapResponse({
                  next: (response) => {
                    patchState(store, {
                      loading: false,
                      success: true,
                      response: response,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        login: rxMethod<any>(
          pipe(
            tap(startLoading),

            switchMap((request) =>
              authService.login(request).pipe(
                tapResponse({
                  next: (response: ApiResponse<LoginResponse>) => {
                    const data = response.data;
                    if (data.twoFaRequired) {
                      patchState(store, {
                        loading: false,
                        twoFaRequired: true,
                        twoFaReference: data.reference || null,
                        twoFaSetupRequired: !!data.twoFaSetupRequired,
                        twoFaSecret: data.secretResponse ?? null,
                        twoFaFailedAttempts: 0,
                      });
                    } else {
                      authService.storeAccessToken(data);
                      userService.getSelfInfo().subscribe({
                        next: (userResponse: ApiResponse<GetSelfInfoResponse>) => {
                          const permissions = userResponse?.data?.permissions || [];
                          authService.savePermissionsToCookie(permissions, cookieService);
                          authService.storeUserInLocalStorage(userResponse.data);
                          patchState(store, { loading: false });
                          router.navigate(['/app']);
                        },
                        error: handleError,
                      });
                    }
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        twoFaSignIn: rxMethod<{ reference: string; code: number }>(
          pipe(
            tap(startLoading),
            switchMap((request) =>
              // An unenrolled user (2FA enforced) verifies against the secret issued at sign-in,
              // which goes through a different endpoint than a normal 2FA challenge.
              (store.twoFaSetupRequired()
                ? authService.twoFaSetupSignIn(request)
                : authService.twoFaSignIn(request)
              ).pipe(
                switchMap((response: ApiResponse<LoginResponse>) => {
                  authService.storeAccessToken(response.data);
                  return userService.getSelfInfo();
                }),
                tapResponse({
                  next: (userResponse: ApiResponse<GetSelfInfoResponse>) => {
                    const permissions = userResponse?.data?.permissions || [];
                    authService.savePermissionsToCookie(permissions, cookieService);
                    authService.storeUserInLocalStorage(userResponse.data);
                    patchState(store, initialState);
                    router.navigate(['/app']);
                  },
                  error: (err: unknown) => {
                    const attempts = store.twoFaFailedAttempts() + 1;

                    if (attempts >= TWO_FA_MAX_ATTEMPTS) {
                      snackBar.openSnackBar(
                        'Too many incorrect codes. Please sign in again.',
                        'error-snackbar',
                      );
                      patchState(store, initialState);
                      return;
                    }

                    // Stay on the code screen so the user can retry with the same reference.
                    const error = StringHelper.getErrorMessage(err as any);
                    snackBar.openSnackBar(
                      /unauthori[sz]ed/i.test(error || '')
                        ? 'Invalid or expired code. Please try again.'
                        : StringHelper.toTitleCase(error),
                      'error-snackbar',
                    );
                    patchState(store, { loading: false, twoFaFailedAttempts: attempts });
                  },
                }),
              ),
            ),
          ),
        ),

        reset() {
          patchState(store, initialState);
        },

        resetSuccessState() {
          patchState(store, {
            success: false,
          });
        },

        resetTwoFa() {
          patchState(store, {
            twoFaRequired: false,
            twoFaReference: null,
            twoFaSetupRequired: false,
            twoFaSecret: null,
            twoFaFailedAttempts: 0,
          });
        },

        clearError() {
          patchState(store, {
            error: null,
          });
        },
      };
    },
  ),
);

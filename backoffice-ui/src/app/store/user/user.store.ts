import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { initialState } from './user.state';
import { ApiResponse } from '../../core/api/api-response';
import { UserService } from '../../shared/services/user.service';
import { DataService } from '../../shared/services/data.service';
import { IChangePassword } from '../../core/models/class/User-and-role.model';

export const UserStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      userService = inject(UserService),
      dataService = inject(DataService),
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
          updating: false,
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

        stopLoading();
        dataService.sendData({ loading: false });
      };

      return {
        getBackOfficeUserById: rxMethod<any>(
          pipe(
            tap(startLoading),
            switchMap((id) =>
              userService.getBackOfficeUserById(id).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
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

        inviteBackOfficeUser: rxMethod<any>(
          pipe(
            tap(startLoading),
            switchMap((request: any) =>
              userService.inviteBackOfficeUser(request).pipe(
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

        resendInviteBackOfficeUser: rxMethod<any>(
          pipe(
            tap(startLoading),
            switchMap((id) =>
              userService.resendBackOfficeUserInvite(id).pipe(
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

        updateBackOfficeUser: rxMethod<any>(
          pipe(
            tap(() =>
              patchState(store, {
                updating: true,
                updateSuccess: false,
              }),
            ),
            switchMap((request: any) =>
              userService.updateBackOfficeUser(request).pipe(
                tapResponse({
                  next: (response) => {
                    patchState(store, {
                      updating: false,
                      updateSuccess: true,
                      response: response,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        toggleBackOfficeUserStatus: rxMethod<any>(
          pipe(
            tap(() => patchState(store, { toggling: true })),
            switchMap((request: any) =>
              userService.toggleBackOfficeUserStatus(request).pipe(
                tapResponse({
                  next: (response) => {
                    patchState(store, {
                      toggling: false,
                      toggleSuccess: true,
                      response: response,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        deleteBackOfficeUser: rxMethod<any>(
          pipe(
            tap(() => patchState(store, { deleting: true })),
            switchMap((id) =>
              userService.deleteBackOfficeUser(id).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      deleting: false,
                      deleteSuccess: true,
                      response: response,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        changePassword: rxMethod<IChangePassword>(
          pipe(
            tap(() => patchState(store, { loading: true })),
            switchMap((request: IChangePassword) =>
              userService.changePassword(request).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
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

        reset() {
          patchState(store, initialState);
        },

        resetSuccessState() {
          patchState(store, {
            success: false,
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

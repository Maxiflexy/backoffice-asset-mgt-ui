import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ApiResponse } from '../../core/api/api-response';
import { RoleService } from '../../shared/services/role.service';
import { initialState } from './role.state';
import { DataService } from '../../shared/services/data.service';

export const RoleStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      roleService = inject(RoleService),
      snackBar = inject(SnackBarService),
      dataService = inject(DataService),
    ) => {
      const startLoading = () =>
        patchState(store, {
          loading: true,
          error: null,
        });

      const stopLoading = () => patchState(store, initialState);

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
        dataService.sendData({ loading: false });
      };

      return {
        getBackOfficeRoles: rxMethod<void>(
          pipe(
            tap(startLoading),
            switchMap(() =>
              roleService.getBackOfficeRole().pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      loading: false,
                      success: true,
                      response: response.data,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        getBackOfficePermissions: rxMethod<void>(
          pipe(
            tap(startLoading),
            switchMap(() =>
              roleService.getBackOfficePermission().pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      loading: false,
                      PermissionSuccess: true,
                      response: response,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        getBackOfficeRoleById: rxMethod<any>(
          pipe(
            tap(startLoading),
            switchMap((id) =>
              roleService.getBackOfficeRoleById(id).pipe(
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

        createBackOfficeRole: rxMethod<any>(
          pipe(
            tap(() =>
              patchState(store, {
                creating: true,
                createSuccess: false,
              }),
            ),
            switchMap((request) =>
              roleService.createBackOfficeRole(request).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      creating: false,
                      createSuccess: true,
                      response: response,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        updateBackOfficeRole: rxMethod<any>(
          pipe(
            tap(() =>
              patchState(store, {
                updating: true,
                updateSuccess: false,
              }),
            ),
            switchMap((request) =>
              roleService.updateBackOfficeRole(request).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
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

        toggleBackOfficeRoleStatus: rxMethod<any>(
          pipe(
            tap(() => patchState(store, { toggling: true })),
            switchMap((request: any) =>
              roleService.toggleBackOfficeRoleStatus(request).pipe(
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

        deleteBackOfficeRole: rxMethod<any>(
          pipe(
            tap(() => patchState(store, { deleting: true })),
            switchMap((id) =>
              roleService.deleteBackOfficeRole(id).pipe(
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

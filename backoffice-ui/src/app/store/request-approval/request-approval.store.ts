import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ApiResponse } from '../../core/api/api-response';
import { initialState } from './request-approval.state';
import { RequestApprovalService } from '../../shared/services/request-approval.service';

export const RequestApprovalStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      requestApprovalService = inject(RequestApprovalService),
      snackBar = inject(SnackBarService),
    ) => {
      const startLoading = () =>
        patchState(store, {
          loading: true,
          error: null,
        });

      const stopLoading = () => patchState(store, initialState);

      const handleError = (err: unknown) => {
        const error = StringHelper.getErrorMessage(err as any);

        snackBar.openSnackBar(StringHelper.toTitleCase(error), 'error-snackbar');

        stopLoading();
      };

      return {
        getApprovalRequestById: rxMethod<any>(
          pipe(
            tap(startLoading),
            switchMap((id) =>
              requestApprovalService.getApprovalRequestById(id).pipe(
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

        approveApprovalRequest: rxMethod<any>(
          pipe(
            tap(() =>
              patchState(store, {
                approving: true,
                approvingSuccess: false,
              }),
            ),
            switchMap((request: any) =>
              requestApprovalService.approveApprovalRequest(request).pipe(
                tapResponse({
                  next: (response) => {
                    patchState(store, {
                      approving: false,
                      approvingSuccess: true,
                      response: response,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        declineApprovalRequest: rxMethod<any>(
          pipe(
            tap(() =>
              patchState(store, {
                declining: true,
                decliningSuccess: false,
              }),
            ),
            switchMap(({ id, comment }: { id: string; comment: string }) =>
              requestApprovalService.declineApprovalRequest(id, comment).pipe(
                tapResponse({
                  next: (response) => {
                    patchState(store, {
                      declining: false,
                      decliningSuccess: true,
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

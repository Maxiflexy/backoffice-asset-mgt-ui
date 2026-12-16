import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ApiResponse } from '../../core/api/api-response';
import { PushNotificationService } from '../../shared/services/push-notification.service';
import { initialState } from './push-notification.state';
import {
  CreatePushNotificationRequest,
  PushNotificationFilterRequest,
} from '../../core/models/class/push-notification.model';

export const PushNotificationStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      service = inject(PushNotificationService),
      snackBar = inject(SnackBarService),
    ) => {
      const handleError = (err: unknown) => {
        const error = StringHelper.getErrorMessage(err as any);
        snackBar.openSnackBar(StringHelper.toTitleCase(error), 'error-snackbar');
        patchState(store, initialState);
      };

      return {
        getNotifications: rxMethod<PushNotificationFilterRequest>(
          pipe(
            tap(() => patchState(store, { loading: true, error: null })),
            switchMap((request) =>
              service.getNotifications(request).pipe(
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

        getNotificationById: rxMethod<string>(
          pipe(
            tap(() => patchState(store, { loading: true, error: null })),
            switchMap((id) =>
              service.getNotificationById(id).pipe(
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

        createNotification: rxMethod<CreatePushNotificationRequest>(
          pipe(
            tap(() => patchState(store, { creating: true, createSuccess: false })),
            switchMap((request) =>
              service.createNotification(request).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      creating: false,
                      createSuccess: true,
                      response,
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
          patchState(store, { success: false, createSuccess: false });
        },
      };
    },
  ),
);

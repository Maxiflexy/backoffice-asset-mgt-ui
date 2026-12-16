import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { AnalyticsService } from '../../shared/services/analytics.service';
import { AnalyticsRequest } from '../../core/models/class/analytics.model';
import { initialState } from './analytics.state';

export const AnalyticsStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      analyticsService = inject(AnalyticsService),
      snackBar = inject(SnackBarService),
    ) => {
      const handleError = (err: unknown) => {
        const error = StringHelper.getErrorMessage(err as any);
        snackBar.openSnackBar(StringHelper.toTitleCase(error), 'error-snackbar');
        patchState(store, { loading: false, error });
      };

      return {
        getAnalytics: rxMethod<AnalyticsRequest>(
          pipe(
            tap(() => patchState(store, { loading: true, success: false, error: null })),
            switchMap((request) =>
              analyticsService.getAnalytics(request).pipe(
                tapResponse({
                  next: (response: any) => {
                    patchState(store, {
                      loading: false,
                      success: true,
                      response: response?.data ?? response ?? null,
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
          patchState(store, { success: false });
        },
      };
    },
  ),
);

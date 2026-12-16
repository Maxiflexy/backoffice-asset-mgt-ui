import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { DashboardService } from '../../shared/services/dashboard.service';
import { DashboardDateRange } from '../../core/models/class/dashboard.model';
import { initialState } from './dashboard.state';

export const DashboardStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      dashboardService = inject(DashboardService),
      snackBar = inject(SnackBarService),
    ) => {
      const handleError = (err: unknown) => {
        const error = StringHelper.getErrorMessage(err as any);
        snackBar.openSnackBar(StringHelper.toTitleCase(error), 'error-snackbar');
        patchState(store, { summaryLoading: false, trendLoading: false, error });
      };

      return {
        getSummary: rxMethod<Partial<DashboardDateRange>>(
          pipe(
            tap(() => patchState(store, { summaryLoading: true, summarySuccess: false, error: null })),
            switchMap((range) =>
              dashboardService.getSummary(range).pipe(
                tapResponse({
                  next: (response: any) => {
                    patchState(store, {
                      summaryLoading: false,
                      summarySuccess: true,
                      summaryResponse: response?.data ?? response ?? null,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        getCustomerCountTrend: rxMethod<Partial<DashboardDateRange>>(
          pipe(
            tap(() => patchState(store, { trendLoading: true, trendSuccess: false, error: null })),
            switchMap((range) =>
              dashboardService.getCustomerCountTrend(range).pipe(
                tapResponse({
                  next: (response: any) => {
                    patchState(store, {
                      trendLoading: false,
                      trendSuccess: true,
                      trendResponse: response?.data ?? response ?? null,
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
          patchState(store, { summarySuccess: false, trendSuccess: false });
        },
      };
    },
  ),
);

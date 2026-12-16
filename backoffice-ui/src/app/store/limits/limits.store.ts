import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ApiResponse } from '../../core/api/api-response';
import { DataService } from '../../shared/services/data.service';
import { initialState, LimitConfiguration } from './limits.state';
import { LimitsService } from '../../shared/services/limits.service';

export const LimitsStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      limitsService = inject(LimitsService),
      snackBar = inject(SnackBarService),
      dataService = inject(DataService),
    ) => {
      const handleError = (err: unknown) => {
        const error = StringHelper.getErrorMessage(err as any);
        snackBar.openSnackBar(StringHelper.toTitleCase(error), 'error-snackbar');
        patchState(store, { loading: false, saving: false, error });
        dataService.sendData({ loading: false });
      };

      return {
        getLimits: rxMethod<void>(
          pipe(
            tap(() => patchState(store, { loading: true, success: false, error: null })),
            switchMap(() =>
              limitsService.getLimits().pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      loading: false,
                      success: true,
                      limitConfigurations: response.data?.limitConfigurations ?? [],
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        setLimits: rxMethod<{ limitConfigurations: LimitConfiguration[] }>(
          pipe(
            tap(() => patchState(store, { saving: true, saveSuccess: false, error: null })),
            switchMap((request) =>
              limitsService.setLimits(request).pipe(
                tapResponse({
                  next: () => {
                    patchState(store, { saving: false, saveSuccess: true });
                    dataService.sendData({ loading: false });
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
      };
    },
  ),
);

import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { DataService } from '../../shared/services/data.service';
import { initialState } from './kyc.state';
import { CustomerKycService } from '../../shared/services/customer-kyc.service';
import { ITreatCustomerKyc } from '../../core/models/class/customer-kyc.model';

export const CustomerKYCStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      customerKycService = inject(CustomerKycService),
      snackBar = inject(SnackBarService),
      dataService = inject(DataService),
    ) => {
      const handleError = (err: unknown) => {
        const error = StringHelper.getErrorMessage(err as any);

        snackBar.openSnackBar(StringHelper.toTitleCase(error), 'error-snackbar');

        patchState(store, initialState);
        dataService.sendData({ loading: false });
      };

      return {
        treatCustomerKyc: rxMethod<{ request: ITreatCustomerKyc; id: string }>(
          pipe(
            tap(() => patchState(store, { toggling: true })),
            switchMap(({ request, id }) =>
              customerKycService.treatCustomerKyc(request, id).pipe(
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

        reset() {
          patchState(store, initialState);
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

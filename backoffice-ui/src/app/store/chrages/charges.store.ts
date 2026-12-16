import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ApiResponse } from '../../core/api/api-response';
import { DataService } from '../../shared/services/data.service';
import { initialState } from './charges.state';
import { ChargesService } from '../../shared/services/charges.service';
import { CreateCharges, UpdateCharges } from '../../core/models/class/charges.model';

export const ChargesStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      chargesService = inject(ChargesService),
      snackBar = inject(SnackBarService),
      dataService = inject(DataService),
    ) => {
      const startLoading = () =>
        patchState(store, {
          loading: true,
          error: null,
        });

      const handleError = (err: unknown) => {
        const error = StringHelper.getErrorMessage(err as any);

        snackBar.openSnackBar(StringHelper.toTitleCase(error), 'error-snackbar');

        patchState(store, initialState);
        dataService.sendData({ loading: false });
      };

      return {
        getCharges: rxMethod<void>(
          pipe(
            tap(startLoading),
            switchMap(() =>
              chargesService.getCharges().pipe(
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

        createCharges: rxMethod<CreateCharges>(
          pipe(
            tap(() =>
              patchState(store, {
                creating: true,
                createSuccess: false,
              }),
            ),
            switchMap((request) =>
              chargesService.createCharges(request).pipe(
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

        updateCharges: rxMethod<UpdateCharges>(
          pipe(
            tap(() =>
              patchState(store, {
                updating: true,
                updateSuccess: false,
              }),
            ),
            switchMap((request) =>
              chargesService.updateCharges(request).pipe(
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

        deleteCharges: rxMethod<string>(
          pipe(
            tap(() => patchState(store, { deleting: true, deleteSuccess: false })),
            switchMap((id) =>
              chargesService.deleteCharges(id).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      deleting: false,
                      deleteSuccess: true,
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

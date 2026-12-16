import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ApiResponse } from '../../core/api/api-response';
import { DataService } from '../../shared/services/data.service';
import { ProductService } from '../../shared/services/product.service';
import { initialState } from './nav.state';

export const NavStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      productService = inject(ProductService),
      snackBar = inject(SnackBarService),
      dataService = inject(DataService),
    ) => {
      const notifyError = (err: unknown) => {
        const message = StringHelper.getErrorMessage(err as any);
        snackBar.openSnackBar(StringHelper.toTitleCase(message), 'error-snackbar');
        dataService.sendData({ loading: false });
        return message;
      };

      return {
        getNavHistory: rxMethod<{ productId: string; request?: any }>(
          pipe(
            tap(() => patchState(store, { loading: true, error: null })),
            switchMap(({ productId, request }) =>
              productService.getNavHistory(productId, request).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      loading: false,
                      success: true,
                      error: null,
                      response: response?.data,
                    });
                  },
                  error: (err: unknown) => {
                    patchState(store, {
                      loading: false,
                      success: false,
                      error: notifyError(err),
                    });
                  },
                }),
              ),
            ),
          ),
        ),

        uploadNav: rxMethod<{
          productId: string;
          payload: { effectiveDate: string; unitPrice: number };
        }>(
          pipe(
            tap(() => patchState(store, { uploading: true, uploadSuccess: false })),
            switchMap(({ productId, payload }) =>
              productService.uploadNav(productId, payload).pipe(
                tapResponse({
                  next: () => {
                    patchState(store, { uploading: false, uploadSuccess: true });
                  },
                  error: (err: unknown) => {
                    notifyError(err);
                    patchState(store, { uploading: false, uploadSuccess: false });
                  },
                }),
              ),
            ),
          ),
        ),

        reset() {
          patchState(store, initialState);
        },

        resetUploadSuccess() {
          patchState(store, { uploadSuccess: false });
        },
      };
    },
  ),
);

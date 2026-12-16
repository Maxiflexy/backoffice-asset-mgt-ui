import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ApiResponse } from '../../core/api/api-response';
import { ProductService } from '../../shared/services/product.service';
import { ProductStatusAction } from '../../core/models/class/product.model';
import { initialState } from './product.state';
import { DataService } from '../../shared/services/data.service';

export const ProductStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      productService = inject(ProductService),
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
        getProducts: rxMethod<any>(
          pipe(
            tap(startLoading),
            switchMap((request) =>
              productService.getProducts(request).pipe(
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

        getProductById: rxMethod<any>(
          pipe(
            tap(startLoading),
            switchMap((id) =>
              productService.getProductById(id).pipe(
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

        createProduct: rxMethod<any>(
          pipe(
            tap(() =>
              patchState(store, {
                creating: true,
                createSuccess: false,
              }),
            ),
            switchMap((request) =>
              productService.createProduct(request).pipe(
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

        updateProduct: rxMethod<any>(
          pipe(
            tap(() =>
              patchState(store, {
                updating: true,
                updateSuccess: false,
              }),
            ),
            switchMap((request) =>
              productService.updateProduct(request).pipe(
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

        toggleProductStatus: rxMethod<{ id: string; action: ProductStatusAction }>(
          pipe(
            tap(() => patchState(store, { toggling: true, toggleSuccess: false })),
            switchMap((request) =>
              productService.toggleProductStatus(request.id, request.action).pipe(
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

        getTemplate: rxMethod<void>(
          pipe(
            tap(() => patchState(store, { templateLoading: true })),
            switchMap(() =>
              productService.getTemplate().pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      templateLoading: false,
                      templateSuccess: true,
                      template: response.data,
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

        resetTemplateState() {
          patchState(store, { templateLoading: false, templateSuccess: false });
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

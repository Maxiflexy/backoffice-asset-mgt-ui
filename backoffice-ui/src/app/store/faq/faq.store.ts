import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ApiResponse } from '../../core/api/api-response';
import { FAQService } from '../../shared/services/faq.service';
import { DataService } from '../../shared/services/data.service';
import { initialState } from './faq.state';
import { CreateFAQ, UpdateFAQ } from '../../core/models/class/faq.model';

export const FAQStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      faqService = inject(FAQService),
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
        getFaq: rxMethod<void>(
          pipe(
            tap(startLoading),
            switchMap(() =>
              faqService.getFaq().pipe(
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

        createFAQ: rxMethod<CreateFAQ>(
          pipe(
            tap(() =>
              patchState(store, {
                creating: true,
                createSuccess: false,
              }),
            ),
            switchMap((request) =>
              faqService.createFaq(request).pipe(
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

        updateFAQ: rxMethod<UpdateFAQ>(
          pipe(
            tap(() =>
              patchState(store, {
                updating: true,
                updateSuccess: false,
              }),
            ),
            switchMap((request) =>
              faqService.updateFaq(request).pipe(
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

        deleteFAQ: rxMethod<string>(
          pipe(
            tap(() => patchState(store, { deleting: true, deleteSuccess: false })),
            switchMap((id) =>
              faqService.deleteFaq(id).pipe(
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

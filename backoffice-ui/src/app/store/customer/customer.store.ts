import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ApiResponse } from '../../core/api/api-response';
import { DataService } from '../../shared/services/data.service';
import { initialState } from './customer.state';
import { CustomerService } from '../../shared/services/customer.service';
import {
  AssignMultipleUserGroup,
  AssignSingleUserGroup,
  CreateGroup,
  ToggleCustomerStatus,
} from '../../core/models/class/customer.model';
import { ITreatBankInfo } from '../../core/models/class/customer-kyc.model';

export const CustomerStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      customerService = inject(CustomerService),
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
        getCustomerUserGroups: rxMethod<any>(
          pipe(
            tap(startLoading),
            switchMap((request) =>
              customerService.getCustomerUserGroups(request).pipe(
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

        getCustomerUserGroupById: rxMethod<string>(
          pipe(
            tap(startLoading),
            switchMap((id) =>
              customerService.getCustomerUserGroupById(id).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      loading: false,
                      successUserGroupById: true,
                      response: response.data,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        toggleCustomerStatus: rxMethod<ToggleCustomerStatus>(
          pipe(
            tap(() => patchState(store, { toggling: true })),
            switchMap((request: any) =>
              customerService.toggleCustomerStatus(request).pipe(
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

        createCustomerUserGroup: rxMethod<CreateGroup>(
          pipe(
            tap(() =>
              patchState(store, {
                creating: true,
                createSuccess: false,
              }),
            ),
            switchMap((request) =>
              customerService.createCustomerUserGroup(request).pipe(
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

        assignSingleUserGroup: rxMethod<AssignSingleUserGroup>(
          pipe(
            tap(() =>
              patchState(store, {
                assigning: true,
                assignSuccess: false,
              }),
            ),
            switchMap((request) =>
              customerService.assignSingleUserGroup(request).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      assigning: false,
                      assignSuccess: true,
                      response: response.data,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        assignMultipleUserGroup: rxMethod<AssignMultipleUserGroup>(
          pipe(
            tap(() =>
              patchState(store, {
                assigning: true,
                assignSuccess: false,
              }),
            ),
            switchMap((request) =>
              customerService.assignMultipleUserGroup(request).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      assigning: false,
                      assignSuccess: true,
                      response: response.data,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        treatPendingBankInfo: rxMethod<ITreatBankInfo>(
          pipe(
            tap(() => patchState(store, { toggling: true })),
            switchMap((request) =>
              customerService.treatBankInfo(request).pipe(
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

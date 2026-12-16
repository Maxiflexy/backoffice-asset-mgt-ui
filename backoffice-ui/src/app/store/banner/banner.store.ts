import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { filter, pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ApiResponse } from '../../core/api/api-response';
import { DataService } from '../../shared/services/data.service';
import { BannerService } from '../../shared/services/banner.service';
import { CustomerService } from '../../shared/services/customer.service';
import { UserGroup } from '../../core/models/class/customer.model';
import { initialState } from './banner.state';
import {
  Banner,
  BannerListRequest,
  CreateBannerRequest,
  UpdateBannerRequest,
} from '../../core/models/class/banner.model';

export const BannerStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      bannerService = inject(BannerService),
      customerService = inject(CustomerService),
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
        getBanners: rxMethod<BannerListRequest>(
          pipe(
            tap(() => patchState(store, { loading: true, error: null })),
            switchMap((request) =>
              bannerService.getBanners(request).pipe(
                tapResponse({
                  next: (response: any) => {
                    const page = response.data;
                    patchState(store, {
                      loading: false,
                      loaded: true,
                      banners: (page?.content || []).map((item: any) => new Banner(item)),
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        /** Reuses the customer module's user-group endpoint for the audience picker. */
        getUserGroups: rxMethod<void>(
          pipe(
            tap(() => patchState(store, { groupsLoading: true })),
            switchMap(() =>
              customerService.getCustomerUserGroups({ pageNumber: 0, pageSize: 100 }).pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    const page = response?.data ?? response;
                    const content = page?.content ?? page?.items ?? [];

                    patchState(store, {
                      groupsLoading: false,
                      userGroups: content.map((item: any) => new UserGroup(item)),
                    });
                  },
                  error: (err: unknown) => {
                    snackBar.openSnackBar(
                      StringHelper.toTitleCase(StringHelper.getErrorMessage(err as any)),
                      'error-snackbar',
                    );
                    patchState(store, { groupsLoading: false });
                  },
                }),
              ),
            ),
          ),
        ),

        getBannerById: rxMethod<string>(
          pipe(
            tap(() => patchState(store, { loading: true, error: null, currentBanner: null })),
            switchMap((id) =>
              bannerService.getBannerById(id).pipe(
                tapResponse({
                  next: (response: ApiResponse<Banner>) => {
                    patchState(store, {
                      loading: false,
                      currentBanner: response.data ? new Banner(response.data) : null,
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        createBanner: rxMethod<CreateBannerRequest>(
          pipe(
            tap(() => patchState(store, { saving: true, saveSuccess: false })),
            switchMap((request) =>
              bannerService.createBanner(request).pipe(
                tapResponse({
                  next: () => patchState(store, { saving: false, saveSuccess: true }),
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        updateBanner: rxMethod<UpdateBannerRequest>(
          pipe(
            tap(() => patchState(store, { saving: true, saveSuccess: false })),
            switchMap((request) =>
              bannerService.updateBanner(request).pipe(
                tapResponse({
                  next: (response: ApiResponse<Banner>) => {
                    const banner = response.data;

                    patchState(store, {
                      saving: false,
                      saveSuccess: true,
                      currentBanner: banner ?? store.currentBanner(),
                      banners: banner
                        ? store
                            .banners()
                            .map((item) =>
                              item.campaignId === banner.campaignId ? new Banner(banner) : item,
                            )
                        : store.banners(),
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        toggleBannerStatus: rxMethod<{ id: string; enabled: boolean }>(
          pipe(
            filter(() => !store.toggling()),
            tap(() =>
              patchState(store, {
                toggling: true,
                toggleSuccess: false,
                toggleError: false,
              }),
            ),
            switchMap(({ id, enabled }) =>
              bannerService.toggleBannerStatus(id, enabled ? 'enable' : 'disable').pipe(
                tapResponse({
                  next: () => {
                    patchState(store, {
                      toggling: false,
                      toggleSuccess: true,
                      toggleError: false,
                    });
                  },
                  error: (err: unknown) => {
                    snackBar.openSnackBar(
                      StringHelper.toTitleCase(StringHelper.getErrorMessage(err as any)),
                      'error-snackbar',
                    );
                    patchState(store, {
                      toggling: false,
                      toggleSuccess: false,
                      toggleError: true,
                    });
                  },
                }),
              ),
            ),
          ),
        ),

        deleteBanner: rxMethod<string>(
          pipe(
            tap(() => patchState(store, { deleting: true, deleteSuccess: false })),
            switchMap((id) =>
              bannerService.deleteBanner(id).pipe(
                tapResponse({
                  next: () => {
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

        resetSuccessState() {
          patchState(store, {
            saveSuccess: false,
            toggleSuccess: false,
            toggleError: false,
            deleteSuccess: false,
          });
        },
      };
    },
  ),
);

import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import { ApiResponse } from '../../core/api/api-response';
import { DataService } from '../../shared/services/data.service';
import { initialState } from './support-settings.state';
import { SupportSettingsService } from '../../shared/services/support-settings.service';
import {
  SupportSettings,
  UpdateSupportContact,
  UpdateSupportSocialLinks,
} from '../../core/models/class/support-settings.model';

export const SupportSettingsStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),
  withMethods(
    (
      store,
      supportSettingsService = inject(SupportSettingsService),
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
        getSupportSettings: rxMethod<void>(
          pipe(
            tap(() => patchState(store, { loading: true, success: false, error: null })),
            switchMap(() =>
              supportSettingsService.getSupportSettings().pipe(
                tapResponse({
                  next: (response: ApiResponse<any>) => {
                    patchState(store, {
                      loading: false,
                      success: true,
                      response: new SupportSettings(response.data),
                    });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        updateContact: rxMethod<UpdateSupportContact>(
          pipe(
            tap(() =>
              patchState(store, {
                savingContact: true,
                contactUpdateSuccess: false,
                error: null,
              }),
            ),
            switchMap((request) =>
              supportSettingsService.updateContact(request).pipe(
                tapResponse({
                  next: () => {
                    patchState(store, { savingContact: false, contactUpdateSuccess: true });
                    dataService.sendData({ loading: false });
                  },
                  error: handleError,
                }),
              ),
            ),
          ),
        ),

        updateSocialLinks: rxMethod<UpdateSupportSocialLinks>(
          pipe(
            tap(() =>
              patchState(store, {
                savingSocialLinks: true,
                socialLinksUpdateSuccess: false,
                error: null,
              }),
            ),
            switchMap((request) =>
              supportSettingsService.updateSocialLinks(request).pipe(
                tapResponse({
                  next: () => {
                    patchState(store, {
                      savingSocialLinks: false,
                      socialLinksUpdateSuccess: true,
                    });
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

        clearError() {
          patchState(store, {
            error: null,
          });
        },
      };
    },
  ),
);

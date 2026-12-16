import { RouterReducerState } from '@ngrx/router-store';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { RouterStateUrl } from './custom-serializer';
export const getRouterState =
  createFeatureSelector<RouterReducerState<RouterStateUrl>>('router');

export const getCurrentRoute = createSelector(getRouterState, (router) => {
  return router.state;
});

export const selectRouterParams = createSelector(
  getCurrentRoute,
  (router) => router && router.params
);

export const selectRouterQueryParams = createSelector(
  getCurrentRoute,
  (router) => router && router.queryParams
);

export const selectCurrentPage = createSelector(
  selectRouterQueryParams,
  (queryParams) => parseInt(queryParams['page'], 10) || 1
);

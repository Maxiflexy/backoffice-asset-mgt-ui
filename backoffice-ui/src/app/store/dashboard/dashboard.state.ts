export interface DashboardState {
  summaryLoading: boolean;
  summarySuccess: boolean;
  summaryResponse: any;
  trendLoading: boolean;
  trendSuccess: boolean;
  trendResponse: any;
  error: string | null;
}

export const initialState: DashboardState = {
  summaryLoading: false,
  summarySuccess: false,
  summaryResponse: null,
  trendLoading: false,
  trendSuccess: false,
  trendResponse: null,
  error: null,
};

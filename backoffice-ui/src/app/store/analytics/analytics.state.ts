export interface AnalyticsState {
  loading: boolean;
  success: boolean;
  error: string | null;
  response: any;
}

export const initialState: AnalyticsState = {
  loading: false,
  success: false,
  error: null,
  response: null,
};

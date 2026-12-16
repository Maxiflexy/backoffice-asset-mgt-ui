export interface LimitConfiguration {
  limitActivity: string;
  globalAmount: number;
  defaultAmount: number;
}

export interface LimitsState {
  loading: boolean;
  success: boolean;
  saving: boolean;
  saveSuccess: boolean;
  error: string | null;
  limitConfigurations: LimitConfiguration[];
}

export const initialState: LimitsState = {
  loading: false,
  success: false,
  saving: false,
  saveSuccess: false,
  error: null,
  limitConfigurations: [],
};

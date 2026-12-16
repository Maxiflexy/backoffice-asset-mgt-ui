export interface DisbursementState {
  toggling: boolean;
  toggleSuccess: boolean;
  error: string | null;
  response: any;
}

export const initialState: DisbursementState = {
  toggling: false,
  toggleSuccess: false,
  error: null,
  response: null,
};

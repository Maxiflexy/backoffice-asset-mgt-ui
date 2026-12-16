export interface CustomerState {
  toggling: boolean;
  toggleSuccess: boolean;
  error: string | null;
  response: any;
}

export const initialState: CustomerState = {
  toggling: false,
  toggleSuccess: false,
  error: null,
  response: null,
};

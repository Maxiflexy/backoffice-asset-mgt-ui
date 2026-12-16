export interface UserState {
  loading: boolean;
  updating: boolean;
  toggling: boolean;
  deleting: boolean;

  success: boolean;
  updateSuccess: boolean;
  toggleSuccess: boolean;
  deleteSuccess: boolean;
  error: string | null;
  response: any;
}

export const initialState: UserState = {
  loading: false,
  updating: false,
  toggling: false,
  deleting: false,

  success: false,
  updateSuccess: false,
  toggleSuccess: false,
  deleteSuccess: false,
  error: null,
  response: null,
};

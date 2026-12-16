export interface ChargesState {
  loading: boolean;
  success: boolean;
  creating: boolean;
  createSuccess: boolean;
  updating: boolean;
  updateSuccess: boolean;
  deleting: boolean;
  deleteSuccess: boolean;
  error: string | null;
  response: any;
}

export const initialState: ChargesState = {
  loading: false,
  success: false,
  creating: false,
  createSuccess: false,
  updating: false,
  updateSuccess: false,
  deleting: false,
  deleteSuccess: false,
  error: null,
  response: null,
};

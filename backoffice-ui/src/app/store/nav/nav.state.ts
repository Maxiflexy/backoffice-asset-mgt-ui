export interface NavState {
  loading: boolean;
  success: boolean;
  uploading: boolean;
  uploadSuccess: boolean;
  error: string | null;
  response: any;
}

export const initialState: NavState = {
  loading: false,
  success: false,
  uploading: false,
  uploadSuccess: false,
  error: null,
  response: null,
};

export interface PushNotificationState {
  loading: boolean;
  success: boolean;
  creating: boolean;
  createSuccess: boolean;
  error: string | null;
  response: any;
}

export const initialState: PushNotificationState = {
  loading: false,
  success: false,
  creating: false,
  createSuccess: false,
  error: null,
  response: null,
};

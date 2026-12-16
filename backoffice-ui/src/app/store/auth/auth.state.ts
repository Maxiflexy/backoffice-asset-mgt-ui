import { TwoFaSecret } from '../../core/models/login-response.model';

export interface AuthState {
  loading: boolean;
  success: boolean;
  initiatingForgotPassword: boolean;
  initiateForgotPasswordSuccess: boolean;
  error: string | null;
  user: any | null;
  response: any;
  onboardingResponse: any;
  loginResponse: any;
  twoFaRequired: boolean;
  twoFaReference: string | null;
  twoFaSetupRequired: boolean;
  twoFaSecret: TwoFaSecret | null;
  twoFaFailedAttempts: number;
}

export const initialState: AuthState = {
  loading: false,
  success: false,
  initiatingForgotPassword: false,
  initiateForgotPasswordSuccess: false,
  error: null,
  user: null,
  response: null,
  onboardingResponse: null,
  loginResponse: null,
  twoFaRequired: false,
  twoFaReference: null,
  twoFaSetupRequired: false,
  twoFaSecret: null,
  twoFaFailedAttempts: 0,
};

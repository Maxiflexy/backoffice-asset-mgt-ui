export type SetPasswordActionType = 'onboarding' | 'reset-password';

export interface ILoginRequest {
  username: string;
  password: string;
  timestamp: string;
  nonce: string;
}

export interface ICompleteOnboardingRequest {
  phoneNumber?: string;
  password: string;
  email: string;
  verificationCode: string;
}

export interface IValidateForgotPasswordOTPRequest {
  email: string;
  verificationCode: string;
}

export interface IResetForgotPasswordRequest {
  email: string;
  verificationCode: string;
  password: string;
}

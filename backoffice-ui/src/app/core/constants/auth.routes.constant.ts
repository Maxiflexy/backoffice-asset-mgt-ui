const ONBOARDING_PATH = 'auth/onboarding/';
export const ONBOARDING_ROUTES = {
  ENTER_DETAILS: ONBOARDING_PATH + 'enter-details',
  SET_PASSWORD: ONBOARDING_PATH + 'set-password',
};

const FORGOT_PASSWORD_PATH = '/auth/forgot-password/';
export const FORGOT_PASSWORD_ROUTES = {
  ENTER_EMAIL: FORGOT_PASSWORD_PATH + 'enter-email',
  VERIFY_EMAIL: FORGOT_PASSWORD_PATH + 'verify-email',
  RESET_PASSWORD: FORGOT_PASSWORD_PATH + 'reset-password',
};

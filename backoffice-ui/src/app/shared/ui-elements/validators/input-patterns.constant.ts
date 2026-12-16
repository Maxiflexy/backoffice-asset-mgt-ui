/**
 * Created by Stephen on 2/12/2025.
 */

export const InputPatterns = {
  EMAIL:
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,

  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{12,}$/, //Min 12 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character

  ACCOUNT_NUMBER: /^\d{10}$/,

  MOBILE_NO: /^\+*\d{9,13}$/,

  PIN: /^(?!.*(\d)\1{3})\d{4,6}$/,

  URL: /^(?:https?:\/\/)?(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b(?:[-a-zA-Z0-9@:%_\+.~#?&//=]*)$/,
};

export const WeakPasswords = [
  'password',
  '123456',
  '12345678',
  'qwerty',
  'abc123',
  'letmein',
  'welcome',
  'iloveyou',
  'admin',
  'monkey',
  'football',
  'sunshine',
  'password1',
  '123123',
];

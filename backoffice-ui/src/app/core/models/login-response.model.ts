export class LoginResponse {
  public accessToken: string;
  public expiresIn: string;
  public passwordExpired: boolean;
  public twoFaRequired: boolean;
  public defaultPassword: boolean;
  public twoFaSetupRequired: boolean;
  public reference: string;
  public secretResponse: TwoFaSecret | null;

  constructor(obj?: any) {
    this.accessToken = (obj && obj.accessToken) || '';
    this.expiresIn = (obj && obj.expiresIn) || '';
    this.passwordExpired = (obj && obj.passwordExpired) || false;
    this.twoFaRequired = (obj && obj.twoFaRequired) || false;
    this.defaultPassword = (obj && obj.defaultPassword) || false;
    this.twoFaSetupRequired = (obj && obj.twoFaSetupRequired) || false;
    this.reference = (obj && obj.reference) || '';
    this.secretResponse = (obj && obj.secretResponse) || null;
  }
}

export interface TwoFaSecret {
  secret: string;
  otpAuthUrl: string;
  qrDataUri: string;
}

export class GetSelfInfoResponse {
  public firstName: string;
  public lastName: string;
  public email: string;
  public phoneNumber: string;
  public role: string;
  public permissions?: string[];
  public lastLoginDate: string;
  public passwordExpiresAt: string;
  public isTwoFaEnabled: boolean;
  public superRole: boolean;

  constructor(obj?: any) {
    this.firstName = (obj && obj.firstName) || '';
    this.lastName = (obj && obj.lastName) || '';
    this.email = (obj && obj.email) || '';
    this.phoneNumber = (obj && obj.phoneNumber) || '';
    this.role = (obj && obj.role) || '';
    this.permissions = (obj && obj.permissions) || [];
    this.lastLoginDate = (obj && obj.lastLoginDate) || '';
    this.passwordExpiresAt = (obj && obj.passwordExpiresAt) || '';
    this.isTwoFaEnabled = (obj && obj.isTwoFaEnabled) || false;
    this.superRole = (obj && obj.superRole) || false;
  }
}
 



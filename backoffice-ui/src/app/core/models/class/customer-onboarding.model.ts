// Matches GET /api/v1/backoffice/customer-onboarding's content[] shape.

 
export class CustomerOnboarding {
  public customerId: string;
  public reference: string;
  public status: string;
  public firstName: string;
  public lastName: string;
  public phoneNumber: string;
  public email: string;
  public referralCode: string;
  public emailVerifiedAt: string;
  public pinCreatedAt: string;
  public completedAt: string;
  public createdAt: string;

  constructor(obj?: any) {
    this.customerId = obj?.customerId || '';
    this.reference = obj?.reference || '';
    this.status = obj?.status || '';
    this.firstName = obj?.firstName || '';
    this.lastName = obj?.lastName || '';
    this.phoneNumber = obj?.phoneNumber || '';
    this.email = obj?.email || '';
    this.referralCode = obj?.referralCode || '';
    this.emailVerifiedAt = obj?.emailVerifiedAt || '';
    this.pinCreatedAt = obj?.pinCreatedAt || '';
    this.completedAt = obj?.completedAt || '';
    this.createdAt = obj?.createdAt || '';
  }

  get fullName(): string {
    return [this.firstName, this.lastName].filter(Boolean).join(' ');
  }
}

// The `status` query param's enum values weren't given - this is a guess
// for the filter dropdown, pending confirmation of the real values.
export const CUSTOMER_ONBOARDING_STATUS_FILTER_OPTIONS = ['IN_PROGRESS', 'COMPLETED'];

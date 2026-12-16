export class ReferralRequest {
  public searchTerm?: string;
  public purchased?: boolean;
  public pageNumber = 0;
  public pageSize = 10;
}

export interface ReferralResponse {
  id?: string;
  referrerFirstName?: string;
  referrerLastName?: string;
  referrerCode?: string;
  referredFirstName?: string;
  referredLastName?: string;
  referredOnboardingDate?: string;
  referredPurchase?: boolean;
}

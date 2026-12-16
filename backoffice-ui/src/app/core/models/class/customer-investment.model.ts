// Mirrors CustomerInvestmentDTO returned by
// GET /api/v1/backoffice/customer/{customerId}/investments
export interface CustomerInvestment {
  id: string;
  investmentLabel?: string;
  accountNumber?: string;
  productId?: string;
  productName?: string;
  productCategoryName?: string;
  productCategoryClass?: string;
  currency?: string;
  depositAmount?: number;
  maturityAmount?: number;
  maturityDate?: string;
  annualInterestRate?: number;
  depositTerm?: string;
  depositTermUnit?: string;
  createdAt?: string;
  closedAt?: string;
  accountStatus?: string;
  accountBalance?: number;
  availableBalance?: number;
  totalInterestAccrued?: number;
  unitsHeld?: number;
}

// Mirrors CustomerEmergencyContactDto returned by
// GET /api/v1/backoffice/customer/{customerId}/emergency-contact
export interface CustomerEmergencyContact {
  contactName?: string;
  email?: string;
  phoneNumber?: string;
  relationship?: string;
  sourceOfIncome?: string;
}

// Matches GET /api/v1/backoffice/customer-kyc's content[] shape exactly -
// this is also all the data the KYC detail page has to work with, since no
// separate get-by-id endpoint exists yet.
export class CustomerKyc {
  public customerUserId: string;
  public kycId: string;
  public firstName: string;
  public lastName: string;
  public phoneNumber: string;
  public email: string;
  public kycStatus: string;
  public nextKycStep: string;
  public initialKycCompleted: boolean;
  public optionalInformationCompleted: boolean;
  public canBuyInvestmentProducts: boolean;

  public identityType: string;
  public identityNumber: string;
  public identityInputCompleted: boolean;
  public identityOtpVerified: boolean;
  public identityOtpVerifiedAt: string;

  public faceMatchCompleted: boolean;
  public faceMatchStatus: string;
  public faceMatchMessage: string;
  public faceMatchedAt: string;

  public personalInformationCompleted: boolean;
  public personalInformationConfirmed: boolean;
  public bankInformationCompleted: boolean;
  public idAndBankInformationCompleted: boolean;
  public indemnityCompleted: boolean;
  public dataProtectionPolicyCompleted: boolean;
  public employmentInformationCompleted: boolean;
  public taxInformationCompleted: boolean;
  public nextOfKinCompleted: boolean;
  public investmentExperienceCompleted: boolean;

  public bankName: string;
  public bankCode: string;
  public accountNumber: string;
  public meansOfIdentification: string;
  public idNumber: string;

  public occupation: string;
  public employmentStatus: string;
  public sourceOfInvestmentFunds: string;

  public taxResidenceCountry: string;
  public taxIdentificationNumber: string;

  public nextOfKinName: string;
  public nextOfKinEmail: string;
  public nextOfKinPhoneNumber: string;
  public nextOfKinDateOfBirth: string;

  constructor(obj?: any) {
    this.customerUserId = obj?.customerUserId || '';
    this.kycId = obj?.kycId || '';
    this.firstName = obj?.firstName || '';
    this.lastName = obj?.lastName || '';
    this.phoneNumber = obj?.phoneNumber || '';
    this.email = obj?.email || '';
    this.kycStatus = obj?.kycStatus || '';
    this.nextKycStep = obj?.nextKycStep || '';
    this.initialKycCompleted = obj?.initialKycCompleted ?? false;
    this.optionalInformationCompleted = obj?.optionalInformationCompleted ?? false;
    this.canBuyInvestmentProducts = obj?.canBuyInvestmentProducts ?? false;

    this.identityType = obj?.identityType || '';
    this.identityNumber = obj?.identityNumber || '';
    this.identityInputCompleted = obj?.identityInputCompleted ?? false;
    this.identityOtpVerified = obj?.identityOtpVerified ?? false;
    this.identityOtpVerifiedAt = obj?.identityOtpVerifiedAt || '';

    this.faceMatchCompleted = obj?.faceMatchCompleted ?? false;
    this.faceMatchStatus = obj?.faceMatchStatus || '';
    this.faceMatchMessage = obj?.faceMatchMessage || '';
    this.faceMatchedAt = obj?.faceMatchedAt || '';

    this.personalInformationCompleted = obj?.personalInformationCompleted ?? false;
    this.personalInformationConfirmed = obj?.personalInformationConfirmed ?? false;
    this.bankInformationCompleted = obj?.bankInformationCompleted ?? false;
    this.idAndBankInformationCompleted = obj?.idAndBankInformationCompleted ?? false;
    this.indemnityCompleted = obj?.indemnityCompleted ?? false;
    this.dataProtectionPolicyCompleted = obj?.dataProtectionPolicyCompleted ?? false;
    this.employmentInformationCompleted = obj?.employmentInformationCompleted ?? false;
    this.taxInformationCompleted = obj?.taxInformationCompleted ?? false;
    this.nextOfKinCompleted = obj?.nextOfKinCompleted ?? false;
    this.investmentExperienceCompleted = obj?.investmentExperienceCompleted ?? false;

    this.bankName = obj?.bankName || '';
    this.bankCode = obj?.bankCode || '';
    this.accountNumber = obj?.accountNumber || '';
    this.meansOfIdentification = obj?.meansOfIdentification || '';
    this.idNumber = obj?.idNumber || '';

    this.occupation = obj?.occupation || '';
    this.employmentStatus = obj?.employmentStatus || '';
    this.sourceOfInvestmentFunds = obj?.sourceOfInvestmentFunds || '';

    this.taxResidenceCountry = obj?.taxResidenceCountry || '';
    this.taxIdentificationNumber = obj?.taxIdentificationNumber || '';

    this.nextOfKinName = obj?.nextOfKinName || '';
    this.nextOfKinEmail = obj?.nextOfKinEmail || '';
    this.nextOfKinPhoneNumber = obj?.nextOfKinPhoneNumber || '';
    this.nextOfKinDateOfBirth = obj?.nextOfKinDateOfBirth || '';
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`.trim();
  }
}

// The `status` query param's enum values weren't given - these are a guess
// for the filter dropdown, pending confirmation of the real values.
export const CUSTOMER_KYC_STATUS_FILTER_OPTIONS = ['PENDING', 'MANDATORY_APPROVED', 'REJECTED'];

/**
 * The 8 checkpoints a customer-kyc record tracks completion for, in the
 * order the API returns them, each given its own legend color - matched
 * against a row's raw `nextKycStep` string via `kycStepColor()` below.
 */
export const KYC_STEP_LEGEND = [
  { label: 'Personal Information', match: /personal/i, color: '#F59E0B' },
  { label: 'ID & Bank Information', match: /bank|identity/i, color: '#1AA551' },
  { label: 'Indemnity', match: /indemnity/i, color: '#2563EB' },
  { label: 'Data Protection Policy', match: /protection|policy/i, color: '#C026D3' },
  { label: 'Employment Information', match: /employment/i, color: '#0EA5E9' },
  { label: 'Tax Information', match: /tax/i, color: '#DC2626' },
  { label: 'Next of Kin', match: /kin/i, color: '#9333EA' },
  { label: 'Investment Experience', match: /investment/i, color: '#EA580C' },
];

/** Falls back to a neutral gray for a step string that matches none of the above. */
export function kycStepColor(step?: string): string {
  if (!step) {
    return '#8F8C89';
  }
  return KYC_STEP_LEGEND.find((s) => s.match.test(step))?.color || '#8F8C89';
}

export interface ITreatCustomerKyc {
  kycApproved: boolean;
  comment?: string;
  rejectionCategory?: string;
}

export type TreatBankInfoType = 'decline' | 'approve';

export interface ITreatBankInfo {
  customerUpdateRequestId: string;
  approved: boolean;
  comment?: string;
}

export const statuses = {
  PENDING: 'PENDING',
  IN_REVIEW: 'IN_REVIEW',
  APPROVED: 'APPROVED',
  DECLINED: 'DECLINED',
};

export interface IBankInfoRequestedData {
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
}

export const KycRejectionCategories: { name: string; value: string }[] = [
  { name: 'Identity Mismatch', value: 'IDENTITY_MISMATCH' },
  { name: 'Invalid Documents', value: 'INVALID_DOCUMENTS' },
  { name: 'Fraud Suspected', value: 'FRAUD_SUSPECTED' },
  { name: 'Ineligible', value: 'INELIGIBLE' },
  { name: 'Other', value: 'OTHER' },
];


export class CustomerBankInfo {
  id: string;
  customerUserId: string;
  customerFullName: string;
  customerEmail: string;
  requestType: string;
  existingData: IBankInfoRequestedData;
  requestedData: IBankInfoRequestedData;
  status: keyof typeof statuses;
  createdAt: string;
  comment: string;
  constructor(obj?: any) {
    this.id = obj?.id || '';
    this.customerUserId = obj?.customerUserId || '';
    this.customerFullName = obj?.customerFullName || '';
    this.customerEmail = obj?.customerEmail || '';
    this.requestType = obj?.requestType || '';
    this.existingData = obj?.existingData || '';
    this.requestedData = obj?.requestedData || '';
    this.status = obj?.status || '';
    this.createdAt = obj?.createdAt || '';
    this.comment = obj?.comment || '';
  }
}

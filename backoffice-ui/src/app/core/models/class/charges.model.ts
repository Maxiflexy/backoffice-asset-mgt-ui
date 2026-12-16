export class ChargesResponse {
  public transactionChargeId: string;
  public transactionFlow: string;
  public transactionChannel: string;
  public currency: string;
  public feeCalculationType: 'FIXED_AMOUNT' | 'PERCENTAGE';
  public feeAmount: number;
  public feeRate: number;
  public minimumFeeAmount: number;
  public maximumFeeAmount: number;
  public enabled: boolean;
  public cbaChargeId: string;

  constructor(obj?: any) {
    this.transactionChargeId = obj?.transactionChargeId || '';
    this.transactionFlow = obj?.transactionFlow || '';
    this.transactionChannel = obj?.transactionChannel || '';
    this.currency = obj?.currency || '';
    this.feeCalculationType = obj?.feeCalculationType || '';
    this.feeAmount = obj?.feeAmount || 0;
    this.feeRate = obj?.feeRate || 0;
    this.minimumFeeAmount = obj?.minimumFeeAmount || 0;
    this.maximumFeeAmount = obj?.maximumFeeAmount || 0;
    this.enabled = obj?.enabled || false;
    this.cbaChargeId = obj?.cbaChargeId || '';
  }
}

export interface CreateCharges {
  transactionFlow: string;
  transactionChannel: string;
  currency: string;
  feeCalculationType: string;
  feeAmount: number;
  feeRate: number;
  minimumFeeAmount: number;
  maximumFeeAmount: number;
  cbaIncomeLedgerAccountId: string;
}

export interface UpdateCharges {
  transactionChargeId: string;
  feeCalculationType: string;
  feeAmount: number;
  feeRate: number;
  minimumFeeAmount: number;
  maximumFeeAmount: number;
}

export const TRANSACTION_FLOWS = [
  {
    name: 'Funding',
    value: 'COLLECTION',
  },
  {
    name: 'Disbursement',
    value: 'DISBURSEMENT',
  },
];

export const TRANSACTION_CHANNELS = [
  {
    name: 'Bank Transfer',
    value: 'BANK_TRANSFER',
  },
  {
    name: 'Direct Debit',
    value: 'DIRECT_DEBIT',
  },
];

export const FEE_CALCULATION_TYPES = [
  {
    name: 'Fixed Amount',
    value: 'FIXED_AMOUNT',
  },
  {
    name: 'Percentage',
    value: 'PERCENTAGE',
  },
];

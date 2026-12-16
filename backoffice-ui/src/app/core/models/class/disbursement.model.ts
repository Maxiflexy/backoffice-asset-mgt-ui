export class DisbursementResponse {
  public disbursementRequestId: string;
  public customerFullName: string;
  public customerEmail: string;
  public customerTransactionHistoryId: string;
  public transactionReference: string;
  public amount: number;
  public currency: string;
  public destinationBankName: string;
  public destinationBankCode: string;
  public destinationAccountNumber: string;
  public destinationAccountName: string;
  public narration: string;
  public disbursementRequestStatus: keyof typeof statuses;
  public createdAt: string;
  public comment: string;

  constructor(obj?: any) {
    this.disbursementRequestId = obj?.disbursementRequestId || '';
    this.customerFullName = obj?.customerFullName || '';
    this.customerEmail = obj?.customerEmail || '';
    this.customerTransactionHistoryId = obj?.customerTransactionHistoryId || '';
    this.transactionReference = obj?.transactionReference || '';
    this.amount = obj?.amount || 0;
    this.currency = obj?.currency || '';
    this.destinationBankName = obj?.destinationBankName || '';
    this.destinationBankCode = obj?.destinationBankCode || '';
    this.destinationAccountNumber = obj?.destinationAccountNumber || '';
    this.destinationAccountName = obj?.destinationAccountName || '';
    this.narration = obj?.narration || '';
    this.disbursementRequestStatus = obj?.disbursementRequestStatus || '';
    this.comment = obj?.comment || '';
    this.createdAt = obj?.createdAt || '';
  }
}

export const statuses = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

export interface ITreatDisbursement {
  disbursementRequestId: string;
  customerFullName: string;
  amount: number;
  currency: string;
  disbursementApproved: boolean;
  comment?: string;
}

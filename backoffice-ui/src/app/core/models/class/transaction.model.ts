import { PagedRequest } from '../../api/paged-request';

export class TransactionResponse {
  public id: string;
  public transactionReference: string;
  public transactionType: string;
  public transactionDirection: string;
  public transactionStatus: TransactionStatus;
  public amount: string;
  public currency: string;
  public narration: string;
  public transactionDate: string;
  public sourceAccountName: string;
  public sourceAccountNumber: string;
  public destinationAccountName: string;
  public destinationAccountNumber: string;
  public createdAt: string;
  // Only populated for INVESTMENT_PURCHASE / LIQUIDATION transactions.
  public customerInvestmentId?: string;
  public investmentProductName?: string;
  public investmentProductDescription?: string;
  public purchaseDate?: string;
  public numberOfUnitsPurchased?: number;
  public unitPriceAtPurchase?: number;
  public totalPriceAtPurchase?: number;

  constructor(obj?: any) {
    this.id = obj?.id || '';
    this.transactionReference = obj?.transactionReference || '';
    this.transactionType = obj?.transactionType || '';
    this.transactionDirection = obj?.transactionDirection || '';
    this.transactionStatus = obj?.transactionStatus || '';
    this.amount = obj?.amount || '';
    this.currency = obj?.currency || '';
    this.narration = obj?.narration || '';
    this.transactionDate = obj?.transactionDate || '';
    this.sourceAccountName = obj?.sourceAccountName || '';
    this.sourceAccountNumber = obj?.sourceAccountNumber || '';
    this.destinationAccountName = obj?.destinationAccountName || '';
    this.destinationAccountNumber = obj?.destinationAccountNumber || '';
    this.createdAt = obj?.createdAt || '';
    this.customerInvestmentId = obj?.customerInvestmentId;
    this.investmentProductName = obj?.investmentProductName;
    this.investmentProductDescription = obj?.investmentProductDescription;
    this.purchaseDate = obj?.purchaseDate;
    this.numberOfUnitsPurchased = obj?.numberOfUnitsPurchased;
    this.unitPriceAtPurchase = obj?.unitPriceAtPurchase;
    this.totalPriceAtPurchase = obj?.totalPriceAtPurchase;
  }
}

export enum TransactionStatus {
  SUCCESS = 'SUCCESS',
  PENDING = 'PENDING',
  FAILED = 'FAILED',
}

export enum TransactionFilter {
  INVESTMENT_PURCHASE = 'INVESTMENT_PURCHASE',
  LIQUIDATION = 'LIQUIDATION',
}

export class TransactionRequest extends PagedRequest {
  status: TransactionStatus;
  searchTerm: string;
  transactionType: TransactionFilter | '';

  constructor(obj?: any) {
    super(obj);
    this.status = obj?.status || '';
    this.searchTerm = obj?.searchTerm || '';
    this.transactionType = obj?.transactionType || '';
  }
}

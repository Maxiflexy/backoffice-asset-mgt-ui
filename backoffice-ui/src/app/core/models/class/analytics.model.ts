export interface AnalyticsSummary {
  investmentPurchaseTotal: number;
  investmentPurchaseCount: number;
  liquidationTotal: number;
  liquidationCount: number;
  walletFundingTotal: number;
  withdrawalTotal: number;
  totalInflow: number;
  totalOutflow: number;
  netFlow: number;
  totalTransactionCount: number;
  successfulTransactionCount: number;
  transactionSuccessRate: number;
  averagePurchaseAmount: number;
  averageLiquidationAmount: number;
}

export interface FlowDataPoint {
  periodStart: string;
  purchases: number;
  liquidations: number;
  walletFunding: number;
  withdrawals: number;
}

export interface GainLoss {
  totalGains: number;
  totalLosses: number;
  netGainLoss: number;
}

export interface CategoryAmount {
  categoryName: string;
  amount: number;
}

export interface AumByCategoryEntry {
  month: string;
  categories: CategoryAmount[];
}

export interface NewCustomerDataPoint {
  periodStart: string;
  count: number;
}

export interface CurrencyExposureItem {
  currency: string;
  investmentCount: number;
  amount: number;
  percentage: number;
}

export interface ProductStatus {
  activeCount: number;
  disabledCount: number;
}

export interface InvestorMix {
  newInvestors: number;
  repeatInvestors: number;
}

export interface VolumeShareItem {
  categoryName: string;
  amount: number;
}

export interface LeaderboardEntry {
  customerId: string;
  customerName: string;
  totalVolume: number;
  purchaseCount: number;
}

/** Used internally for building stacked bar charts */
export interface ProductCategoryDataPoint {
  period: string;
  [category: string]: number | string;
}

export interface AnalyticsData {
  from: string;
  to: string;
  currency: string;
  granularity: string;
  summary: AnalyticsSummary;
  flows: FlowDataPoint[];
  gainLoss: GainLoss;
  aumByCategory: AumByCategoryEntry[];
  volumeByCategory: AumByCategoryEntry[];
  newCustomers: NewCustomerDataPoint[];
  currencyExposure: CurrencyExposureItem[];
  productStatus: ProductStatus;
  investorMix: InvestorMix;
  volumeShareByCategory: VolumeShareItem[];
  leaderboard: LeaderboardEntry[];
}

export type AnalyticsCurrency = 'NGN' | 'USD' | 'EUR' | 'GBP';
export type AnalyticsGranularity = 'DAILY' | 'MONTHLY' | 'YEARLY';

export class AnalyticsRequest {
  from: string;
  to: string;
  currency: AnalyticsCurrency;
  granularity: AnalyticsGranularity;

  constructor(obj?: any) {
    this.from = obj?.from || '';
    this.to = obj?.to || '';
    this.currency = obj?.currency || 'NGN';
    this.granularity = obj?.granularity || 'MONTHLY';
  }
}

export const PRODUCT_CATEGORY_COLORS: Record<string, string> = {
  MMF: '#e8ab38',
  MONEY_MARKET_FUNDS: '#e8ab38',
  MUTUAL_FUNDS: '#22c55e',
  EQUITIES: '#9333ea',
  ETFS: '#3b4252',
  ETF: '#3b4252',
  REITS: '#f9a8d4',
  REIT: '#f9a8d4',
  ALTERNATIVE_INVESTMENT: '#2dd4bf',
  TREASURY_BILLS: '#f472b6',
  FIXED_INCOME: '#c084fc',
  BONDS: '#fb923c',
  FIXED_DEPOSIT: '#60a5fa',
  Uncategorised: '#94a3b8',
  UNCATEGORISED: '#94a3b8',
};

export const PRODUCT_CATEGORY_LABELS: Record<string, string> = {
  MMF: 'Money Market Funds',
  MONEY_MARKET_FUNDS: 'Money Market Funds',
  MUTUAL_FUNDS: 'Mutual Funds',
  EQUITIES: 'Equities',
  ETFS: 'ETFs',
  ETF: 'ETFs',
  REITS: 'REITs',
  REIT: 'REITs',
  ALTERNATIVE_INVESTMENT: 'Alternative Investment',
  TREASURY_BILLS: 'Treasury Bills',
  FIXED_INCOME: 'Fixed Income',
  BONDS: 'Bonds',
  FIXED_DEPOSIT: 'Fixed Deposit',
  Uncategorised: 'Uncategorised',
  UNCATEGORISED: 'Uncategorised',
};

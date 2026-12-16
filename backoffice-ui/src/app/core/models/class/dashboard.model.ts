export interface DashboardSummary {
  numberOfCustomers: number;
  pendingOnboardingRequests: number;
  assetsUnderManagement: number;
  totalTransactionValue: number;
  netFlow: number;
}

export interface CustomerCountTrendPoint {
  period: string;
  count: number;
}

export type DashboardPeriod = 'LAST_3_MONTHS' | 'LAST_6_MONTHS' | 'LAST_1_YEAR' | 'CUSTOM';

export const DASHBOARD_PERIODS: { label: string; value: DashboardPeriod }[] = [
  { label: 'Last 3 months', value: 'LAST_3_MONTHS' },
  { label: 'Last 6 months', value: 'LAST_6_MONTHS' },
  { label: 'Last 1 year', value: 'LAST_1_YEAR' },
];

export interface DashboardDateRange {
  startDate: string;
  endDate: string;
}

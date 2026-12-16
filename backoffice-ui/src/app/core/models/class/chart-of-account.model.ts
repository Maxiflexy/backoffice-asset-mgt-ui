export interface LedgerAccount {
  cbaLedgerAccountId: string;
  cbaLedgerAccountCode: string;
  cbaLedgerAccountName: string;
  ledgerAccountType: string;
  ledgerAccountUsage: string;
  cbaLedgerAccountParentCode: string;
  manualEntriesAllowed: boolean;
  active: boolean;
  description: string;
}

export interface FinancialActivityMapping {
  cbaActivityMappingId: string;
  financialActivityName: string;
  cbaLedgerAccountCode: string;
  cbaLedgerAccountName: string;
  ledgerAccountType: string;
}

/**
 * The product Accounting section's 9 account fields, sectioned the way the
 * real back-office accounting UI groups them (Assets/Liabilities/Expenses/
 * Income) - matches which side of the books each field actually posts to.
 * `ledgerAccountType` group headers themselves come from the chart of
 * accounts; this mapping only says which header each *field* belongs under.
 */
export const ACCOUNTING_FIELD_GROUPS: { key: string; label: string; group: string }[] = [
  { key: 'cbaSavingsReferenceAccountId', label: 'Savings Reference Account', group: 'Assets' },
  { key: 'cbaFeesReceivableAccountId', label: 'Fees Receivable Account', group: 'Assets' },
  { key: 'cbaPenaltiesReceivableAccountId', label: 'Penalties Receivable Account', group: 'Assets' },

  { key: 'cbaSavingsControlAccountId', label: 'Savings Control Account', group: 'Liabilities' },
  { key: 'cbaTransfersInSuspenseAccountId', label: 'Transfers-In Suspense Account', group: 'Liabilities' },
  { key: 'cbaInterestPayableAccountId', label: 'Interest Payable Account', group: 'Liabilities' },

  { key: 'cbaInterestOnSavingsAccountId', label: 'Interest On Savings Account', group: 'Expenses' },

  { key: 'cbaIncomeFromFeeAccountId', label: 'Income From Fee Account', group: 'Income' },
  { key: 'cbaIncomeFromPenaltyAccountId', label: 'Income From Penalty Account', group: 'Income' },
];

export const UNIT_BASED_ACCOUNTING_FIELD_GROUPS: { key: string; label: string; group: string }[] = [
  { key: 'cbaUnitSubscriptionCollectionAccountId', label: 'Unit Subscription Collection Account', group: 'Assets' },

  { key: 'cbaUnitSubscriptionSuspenseAccountId', label: 'Unit Subscription Suspense Account', group: 'Liabilities' },

  { key: 'cbaUnitHolderEquityAccountId', label: 'Unit Holder Equity Account', group: 'Equity' },

  { key: 'cbaIncomeFromFeeAccountId', label: 'Income From Fee Account', group: 'Income' },
];

// The real ledgerAccountType values come from the chart of accounts and their
// exact spelling/casing isn't guaranteed - match loosely by substring instead
// of an exact enum comparison.
const GROUP_MATCHERS: Record<string, RegExp> = {
  Assets: /asset/i,
  Liabilities: /liabilit/i,
  Income: /income|revenue/i,
  Expenses: /expense/i,
  Equity: /equity/i,
};

/** Ledger accounts whose real `ledgerAccountType` matches the given field group. */
export function ledgerAccountsForGroup(accounts: LedgerAccount[], group: string): LedgerAccount[] {
  const matcher = GROUP_MATCHERS[group];
  const matched = matcher ? accounts.filter((a) => matcher.test(a.ledgerAccountType || '')) : [];
  // Fall back to the full list if the chart of accounts doesn't carry a
  // recognizable type for this group yet, so the field is never left unusable.
  return matched.length ? matched : accounts;
}

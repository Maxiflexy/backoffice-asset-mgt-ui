export class ProductCategory {
  public id: string;
  public name: string;
  public categoryClass: string;
  public returnModel: string;
  public cbaAccountingRuleId: string;
  public currency: string;
  public enabled: boolean;
  public createdAt: string;

  constructor(obj?: any) {
    this.id = obj?.id || obj?.productCategoryId || '';
    this.name = obj?.name || obj?.categoryName || '';
    this.categoryClass = obj?.categoryClass || '';
    this.returnModel = obj?.returnModel || '';
    this.cbaAccountingRuleId = obj?.cbaAccountingRuleId || '';
    this.currency = obj?.currency || '';
    this.enabled = obj?.enabled ?? false;
    this.createdAt = obj?.createdAt || '';
  }

  /** Friendly label for `name` - `name` itself stays the raw enum code (e.g. MONEY_MARKET_FUNDS). */
  get displayName(): string {
    return CATEGORY_NAME_LABELS[this.name] || humanizeCode(this.name);
  }

  /**
   * Shapes this category into the wire format the create endpoint expects.
   * Confirmed via the real payload sample - exactly these 4 fields, nothing
   * else. categoryClass is deliberately not sent: the backend's CategoryName
   * enum carries its own class, so it's derived server-side from categoryName.
   */
  toCreatePayload(): Record<string, any> {
    return {
      categoryName: this.name,
      cbaAccountingRuleId: this.cbaAccountingRuleId,
      currency: this.currency,
    };
  }

  /**
   * Shapes this category into the wire format the update endpoint expects.
   * Confirmed via the real payload sample: PUT only accepts the name back -
   * class/return model/accounting rule/currency/status are not editable post-creation.
   * Note productCategoryId/categoryId/categoryCode are never part of any request body.
   */
  toUpdatePayload(): Record<string, any> {
    return {
      productCategoryId: this.id,
      categoryName: this.name,
    };
  }
}

// Note: the "Select a Class" step screens spelled this "Fixed Tenure", but every
// screen that displays a persisted category (view/edit/list) spells it "Fixed Tenor" -
// showing the latter everywhere so a category's class reads the same post-creation.
export const CATEGORY_CLASS_LABELS: Record<string, string> = {
  FIXED_TENOR: 'Fixed Tenor',
  UNIT_BASED: 'Unit-based',
};

export const CATEGORY_CLASSES = Object.keys(CATEGORY_CLASS_LABELS);

// Confirmed enum: CategoryName is a closed set, each value tied to exactly one class.
export const CATEGORY_NAME_LABELS: Record<string, string> = {
  MONEY_MARKET_FUNDS: 'Money Market Funds',
  MUTUAL_FUNDS: 'Mutual Funds',
  EQUITIES: 'Equities',
  EXCHANGE_TRADED_FUNDS: 'ETFs',
  REAL_ESTATE_INVESTMENT_TRUSTS: 'REITs',
  ALTERNATIVE_INVESTMENTS: 'Alternative Investments',

  SHARES: 'Shares',

  TREASURY_BILLS: 'Treasury Bills',
  FIXED_INCOME: 'Fixed Income',
  BONDS: 'Bonds',
  FIXED_DEPOSIT: 'Fixed Deposit',
  COMMERCIAL_PAPER: 'Commercial Paper',
};

export const CATEGORY_NAMES_BY_CLASS: Record<string, string[]> = {
  UNIT_BASED: [
    'MONEY_MARKET_FUNDS',
    'MUTUAL_FUNDS',
    'EQUITIES',
    'EXCHANGE_TRADED_FUNDS',
    'REAL_ESTATE_INVESTMENT_TRUSTS',
    'ALTERNATIVE_INVESTMENTS',
  ],
  FIXED_TENOR: ['TREASURY_BILLS', 'FIXED_INCOME', 'BONDS', 'FIXED_DEPOSIT', 'COMMERCIAL_PAPER'],
};

// Example categories shown as a hint once a class is picked in the "Select a Class" step.
export const CATEGORY_CLASS_EXAMPLES: Record<string, string[]> = Object.fromEntries(
  Object.entries(CATEGORY_NAMES_BY_CLASS).map(([categoryClass, names]) => [
    categoryClass,
    names.map((name) => CATEGORY_NAME_LABELS[name] || name),
  ]),
);

// Confirmed enum (with the real descriptions) - Return Model is a real,
// user-selected field on create, and is what drives the /products/template
// fetch (it's not settable post-creation - absent from the update payload).
export const RETURN_MODEL_OPTIONS = [
  {
    value: 'INTEREST_AT_MATURITY',
    label: 'Interest at Maturity',
    description:
      'Interest is realized at the end of a fixed term. Withdrawal before maturity is penalized.',
  },
  {
    value: 'INTEREST_WHILE_HELD',
    label: 'Interest While Held',
    description: 'Interest accrues for as long as the holding is held. There is no maturity date.',
  },
  {
    value: 'UNIT_PRICE_MOVEMENT',
    label: 'Unit Price Movement',
    description: 'Value moves only with the unit price. No interest is earned.',
  },
  {
    value: 'CASH_ON_DEMAND',
    label: 'Cash on Demand',
    description:
      'Holds value, earns nothing, and is withdrawable on demand. Typically used by the wallet.',
  },
];

export const RETURN_MODEL_LABELS: Record<string, string> = Object.fromEntries(
  RETURN_MODEL_OPTIONS.map((option) => [option.value, option.label]),
);

export const PRODUCT_CATEGORY_STATUS_FILTER_OPTIONS = ['ACTIVE', 'DISABLED'];

// /products/template's currencyOptions only returns a code + name (no symbol) -
// a small lookup for the common ones, falling back to the raw code otherwise.
export const CURRENCY_SYMBOLS: Record<string, string> = {
  NGN: '₦',
  USD: '$',
  GBP: '£',
  EUR: '€',
};

export function currencySymbolFor(currencyCode?: string): string {
  return CURRENCY_SYMBOLS[currencyCode || ''] || currencyCode || '';
}

/** FIXED_DEPOSIT -> "Fixed Deposit". Already-readable values are returned as-is. */
export function humanizeCode(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  const str = String(value).trim();
  if (/[a-z]/.test(str)) {
    return str;
  }
  return str
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(' ');
}

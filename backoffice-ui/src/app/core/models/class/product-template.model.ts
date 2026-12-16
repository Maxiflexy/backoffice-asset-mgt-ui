// Typed shape of GET /api/v1/backoffice/products/template?returnModel=...

export interface ProductTemplateCurrencyOption {
  currency: string;
  cbaCurrencyName: string;
}

export interface ProductTemplateEnumOption {
  cbaEnumId: string;
  displayName: string;
}

export interface ProductTemplateChargeOption {
  cbaChargeId: string;
  chargeName: string;
}

export interface ProductTemplatePaymentChannelOption {
  cbaPaymentChannelId: string;
  paymentChannelName: string;
}

export interface ProductTemplateLedgerAccountOption {
  cbaLedgerAccountId: string;
  cbaLedgerAccountCode: string;
  cbaLedgerAccountName: string;
  ledgerAccountType: string;
}

export interface ProductTemplateTaxGroupOption {
  cbaTaxGroupId: string;
  taxGroupName: string;
}

export interface ProductCategoryNameOption {
  categoryCode: string;
  categoryName: string;
  categoryClass: string;
}


export interface ProductTemplate {
  categoryClassOptions: string[];
  categoryNameOptions: ProductCategoryNameOption[];
  currencyOptions: ProductTemplateCurrencyOption[];
  accountingRuleOptions: ProductTemplateEnumOption[];
  interestCompoundingPeriodOptions: ProductTemplateEnumOption[];
  interestPostingPeriodOptions: ProductTemplateEnumOption[];
  interestCalculationTypeOptions: ProductTemplateEnumOption[];
  interestCalculationDaysInYearOptions: ProductTemplateEnumOption[];
  chargeOptions: ProductTemplateChargeOption[];
  paymentChannelOptions: ProductTemplatePaymentChannelOption[];
  ledgerAccountOptions: ProductTemplateLedgerAccountOption[];
  lockInPeriodFrequencyOptions: ProductTemplateEnumOption[];
  preClosurePenalInterestOnOptions: ProductTemplateEnumOption[];
  periodFrequencyOptions: ProductTemplateEnumOption[];
  penaltyOptions: ProductTemplateChargeOption[];
  taxGroupOptions: ProductTemplateTaxGroupOption[];
  chartPeriodOptions: ProductTemplateEnumOption[];
  chartEntityTypeOptions: ProductTemplateEnumOption[];
  chartAttributeNameOptions: ProductTemplateEnumOption[];
  chartConditionTypeOptions: ProductTemplateEnumOption[];
  chartIncentiveTypeOptions: ProductTemplateEnumOption[];
}

export const EMPTY_PRODUCT_TEMPLATE: ProductTemplate = {
  categoryClassOptions: [],
  categoryNameOptions: [],
  currencyOptions: [],
  accountingRuleOptions: [],
  interestCompoundingPeriodOptions: [],
  interestPostingPeriodOptions: [],
  interestCalculationTypeOptions: [],
  interestCalculationDaysInYearOptions: [],
  chargeOptions: [],
  paymentChannelOptions: [],
  ledgerAccountOptions: [],
  lockInPeriodFrequencyOptions: [],
  preClosurePenalInterestOnOptions: [],
  periodFrequencyOptions: [],
  penaltyOptions: [],
  taxGroupOptions: [],
  chartPeriodOptions: [],
  chartEntityTypeOptions: [],
  chartAttributeNameOptions: [],
  chartConditionTypeOptions: [],
  chartIncentiveTypeOptions: [],
};

/**
 * The core-banking template ships placeholder enum entries (e.g. an "Invalid"
 * period frequency) that must never be selectable - strip them once, here,
 * so every dropdown built from the template is clean.
 */
export function sanitizeProductTemplate(raw: Partial<ProductTemplate> | null | undefined): ProductTemplate {
  const template: any = { ...EMPTY_PRODUCT_TEMPLATE, ...(raw || {}) };
  for (const key of Object.keys(template)) {
    const list = template[key];
    if (Array.isArray(list)) {
      template[key] = list.filter(
        (option: any) =>
          !(option && typeof option === 'object' && /^invalid$/i.test(String(option.displayName ?? '').trim())),
      );
    }
  }
  return template as ProductTemplate;
}

export const RETURN_MODELS = [
  'INTEREST_AT_MATURITY',
  'INTEREST_WHILE_HELD',
  'UNIT_PRICE_MOVEMENT',
  'CASH_ON_DEMAND',
];

/**
 * app-custom-input's `select`/`radio` types render an array of either plain
 * strings, or objects read via its `key`/`label` inputs. Ledger accounts use
 * `cbaLedgerAccountId`/`cbaLedgerAccountName`; everything else in the template
 * uses `cbaEnumId`/`displayName` (or `currency`/`cbaCurrencyName`,
 * `cbaChargeId`/`chargeName`, `cbaTaxGroupId`/`taxGroupName`) - pass the right
 * key/label pair alongside the option list to app-custom-input's
 * [key]/[label] inputs rather than converting shapes here.
 */
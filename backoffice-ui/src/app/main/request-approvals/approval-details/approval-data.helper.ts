import { StringHelper } from '../../../core/helpers/strings-helper';
import { ProductTemplate } from '../../../core/models/class/product-template.model';
import { codeLabel } from '../../../shared/pipes/code-label.pipe';

/** One row in the "Data to update" grid - either a single value or a list of lines. */
export interface ApprovalDataEntry {
  key: string;
  label: string;
  value: string;
  lines?: string[];
}

export interface ApprovalLookups {
  template?: ProductTemplate | null;
  /** productCategoryId -> readable category name */
  categories?: Map<string, string>;
}

/** Template list that holds the options for a given cba*Id field. */
const ENUM_FIELD_SOURCES: Record<string, keyof ProductTemplate> = {
  cbaInterestCompoundingPeriodId: 'interestCompoundingPeriodOptions',
  cbaInterestPostingPeriodId: 'interestPostingPeriodOptions',
  cbaInterestCalculationTypeId: 'interestCalculationTypeOptions',
  cbaInterestCalculationDaysInYearId: 'interestCalculationDaysInYearOptions',
  cbaMinimumHoldingPeriodId: 'periodFrequencyOptions',
  cbaMinimumDepositTermFrequencyId: 'periodFrequencyOptions',
  cbaMaximumDepositTermFrequencyId: 'periodFrequencyOptions',
  cbaAccountingRuleId: 'accountingRuleOptions',
  periodFrequency: 'chartPeriodOptions',
};

/** Friendlier labels for fields whose camelCase name reads badly. */
const LABEL_OVERRIDES: Record<string, string> = {
  cbaMinimumHoldingPeriodId: 'Minimum Holding Period Unit',
  cbaMinimumDepositTermFrequencyId: 'Minimum Deposit Term Unit',
  cbaMaximumDepositTermFrequencyId: 'Maximum Deposit Term Unit',
  cbaInterestCompoundingPeriodId: 'Interest Compounding Period',
  cbaInterestPostingPeriodId: 'Interest Posting Period',
  cbaInterestCalculationTypeId: 'Interest Calculation Type',
  cbaInterestCalculationDaysInYearId: 'Days in Year',
  cbaAccountingRuleId: 'Accounting Rule',
  productCategoryId: 'Product Category',
};

function isEmpty(value: any): boolean {
  return (
    value === null ||
    value === undefined ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  );
}

export function approvalFieldLabel(key: string): string {
  if (LABEL_OVERRIDES[key]) {
    return LABEL_OVERRIDES[key];
  }
  // cbaSavingsControlAccountId -> "Savings Control Account"
  const stripped = key.replace(/^cba(?=[A-Z])/, '').replace(/Id$/, '');
  return StringHelper.formatLabel(stripped || key);
}

/** Resolves an id-valued field to a readable name, or returns undefined. */
function resolveId(key: string, value: any, lookups: ApprovalLookups): string | undefined {
  const id = String(value);
  if (key === 'productCategoryId') {
    return lookups.categories?.get(id);
  }
  const template = lookups.template;
  if (!template) {
    return undefined;
  }
  if (/^cba\w*AccountId$/.test(key)) {
    const account = template.ledgerAccountOptions?.find((a) => String(a.cbaLedgerAccountId) === id);
    return account
      ? account.cbaLedgerAccountCode
        ? `${account.cbaLedgerAccountName} (${account.cbaLedgerAccountCode})`
        : account.cbaLedgerAccountName
      : undefined;
  }
  const source = ENUM_FIELD_SOURCES[key];
  if (source) {
    const options = (template[source] as any[]) || [];
    return options.find((o) => String(o?.cbaEnumId) === id)?.displayName;
  }
  return undefined;
}

function formatScalar(key: string, value: any, lookups: ApprovalLookups): string {
  if (isEmpty(value)) {
    return '--';
  }
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  const resolved = resolveId(key, value, lookups);
  if (resolved) {
    return resolved;
  }
  const text = StringHelper.decodeHtmlEntities(String(value));
  // Enum-style codes (FIXED_TENOR) read better as labels.
  return /^[A-Z][A-Z0-9_]+$/.test(text) && text.includes('_') ? codeLabel(text) : text;
}

/** "{ chartName, slabs: [...] }" -> human-readable lines instead of "[object Object]". */
function objectLines(obj: Record<string, any>, lookups: ApprovalLookups, indent = ''): string[] {
  const lines: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    if (isEmpty(value)) {
      continue;
    }
    const label = approvalFieldLabel(key);
    if (Array.isArray(value)) {
      if (value.every((v) => v === null || typeof v !== 'object')) {
        lines.push(
          `${indent}${label}: ${value.map((v) => formatScalar(key, v, lookups)).join(', ')}`,
        );
      } else {
        value.forEach((item, index) => {
          lines.push(`${indent}${label} ${index + 1}:`);
          lines.push(...objectLines(item || {}, lookups, `${indent}    `));
        });
      }
    } else if (typeof value === 'object') {
      lines.push(`${indent}${label}:`);
      lines.push(...objectLines(value, lookups, `${indent}    `));
    } else {
      lines.push(`${indent}${label}: ${formatScalar(key, value, lookups)}`);
    }
  }
  return lines;
}

/** Turns a parsed dataToUpdate object into display rows. */
export function buildApprovalEntries(
  data: Record<string, any> | null | undefined,
  lookups: ApprovalLookups = {},
): ApprovalDataEntry[] {
  if (!data || typeof data !== 'object') {
    return [];
  }
  return Object.entries(data)
    .filter(([, value]) => !isEmpty(value))
    .map(([key, value]) => {
      const label = approvalFieldLabel(key);
      if (Array.isArray(value) && value.every((v) => v === null || typeof v !== 'object')) {
        return {
          key,
          label,
          value: value.map((v) => formatScalar(key, v, lookups)).join(', '),
        };
      }
      if (typeof value === 'object') {
        const lines = Array.isArray(value)
          ? value.flatMap((item, index) => [
              `${index + 1}.`,
              ...objectLines(item || {}, lookups, '    '),
            ])
          : objectLines(value, lookups);
        return { key, label, value: '', lines };
      }
      return { key, label, value: formatScalar(key, value, lookups) };
    });
}

/**
 * dataToUpdate is normally a JSON object, but delete_* requests store only the
 * target id as a JSON string ("\"abc-123\"") - normalise both shapes.
 */
export function parseApprovalData(raw: string | null | undefined): {
  data: Record<string, any> | null;
  targetId: string | null;
} {
  if (!raw) {
    return { data: null, targetId: null };
  }
  let parsed: any = raw;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Not JSON - treat the raw string as the value itself.
  }
  if (parsed && typeof parsed === 'object') {
    return { data: parsed, targetId: null };
  }
  if (parsed === null || parsed === undefined || parsed === '') {
    return { data: null, targetId: null };
  }
  return { data: null, targetId: String(parsed) };
}

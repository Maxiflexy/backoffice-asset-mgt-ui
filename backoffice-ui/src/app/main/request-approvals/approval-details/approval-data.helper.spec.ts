import { buildApprovalEntries, parseApprovalData } from './approval-data.helper';
import { StringHelper } from '../../../core/helpers/strings-helper';
import { MaskPipe } from '../../../shared/pipes/mask.pipe';
import { codeLabel } from '../../../shared/pipes/code-label.pipe';
import {
  EMPTY_PRODUCT_TEMPLATE,
  sanitizeProductTemplate,
} from '../../../core/models/class/product-template.model';
import { Product } from '../../../core/models/class/product.model';

describe('approval data helper', () => {
  it('treats a JSON-string dataToUpdate (delete requests) as a target id', () => {
    expect(parseApprovalData('"role-123"')).toEqual({ data: null, targetId: 'role-123' });
    expect(parseApprovalData('{"name":"x"}')).toEqual({ data: { name: 'x' }, targetId: null });
    expect(parseApprovalData('')).toEqual({ data: null, targetId: null });
  });

  it('renders nested objects as readable lines instead of [object Object]', () => {
    const entries = buildApprovalEntries({
      interestRateChart: { chartName: 'Main', slabs: [{ annualInterestRate: 12 }] },
    });
    const chart = entries.find((e) => e.key === 'interestRateChart')!;
    expect(chart.lines!.join('\n')).not.toContain('[object Object]');
    expect(chart.lines!.join('\n')).toContain('Chart Name: Main');
    expect(chart.lines!.join('\n')).toContain('Annual Interest Rate: 12');
  });

  it('resolves CBA ids through the product template', () => {
    const template = {
      ...EMPTY_PRODUCT_TEMPLATE,
      interestCompoundingPeriodOptions: [{ cbaEnumId: '1', displayName: 'Daily' }],
      ledgerAccountOptions: [
        {
          cbaLedgerAccountId: '14',
          cbaLedgerAccountCode: '1001',
          cbaLedgerAccountName: 'Savings Control',
          ledgerAccountType: 'ASSET',
        },
      ],
    };
    const entries = buildApprovalEntries(
      { cbaInterestCompoundingPeriodId: '1', cbaSavingsControlAccountId: 14 },
      { template },
    );
    expect(entries.find((e) => e.key === 'cbaInterestCompoundingPeriodId')!.value).toBe('Daily');
    expect(entries.find((e) => e.key === 'cbaSavingsControlAccountId')!.value).toBe(
      'Savings Control (1001)',
    );
  });
});

describe('StringHelper.decodeHtmlEntities', () => {
  it('decodes API-encoded text, including double encoding', () => {
    expect(StringHelper.decodeHtmlEntities('Fees &amp; charges &gt; 5%')).toBe(
      'Fees & charges > 5%',
    );
    expect(StringHelper.decodeHtmlEntities('A &amp;amp; B')).toBe('A & B');
    expect(StringHelper.decodeHtmlEntities('It&#39;s')).toBe("It's");
    expect(StringHelper.decodeHtmlEntities('plain')).toBe('plain');
  });
});

describe('MaskPipe', () => {
  it('keeps only the last four characters', () => {
    expect(new MaskPipe().transform('22212343699')).toBe('******3699');
    expect(new MaskPipe().transform('')).toBe('');
  });
});

describe('codeLabel', () => {
  it('maps enum codes to readable names', () => {
    expect(codeLabel('FIXED_DEPOSIT')).toBe('Fixed Deposit');
    expect(codeLabel('FIXED_TENOR')).toBe('Fixed Tenor');
    expect(codeLabel('COMMERCIAL_PAPER')).toBe('Commercial Paper');
    expect(codeLabel('Already Readable')).toBe('Already Readable');
  });
});

describe('product template / payload', () => {
  it('strips "Invalid" placeholder options', () => {
    const template = sanitizeProductTemplate({
      periodFrequencyOptions: [
        { cbaEnumId: '0', displayName: 'Days' },
        { cbaEnumId: '4', displayName: 'Invalid' },
      ],
    });
    expect(template.periodFrequencyOptions.map((o) => o.displayName)).toEqual(['Days']);
  });

  it('only sends the field group of the selected category class', () => {
    const product = new Product({
      categoryClass: 'UNIT_BASED',
      unitPrice: 10,
      minimumDepositAmount: 5000,
      minimumDepositTerm: '91',
    });
    const payload = product.toCreatePayload();
    expect(payload['unitPrice']).toBeDefined();
    expect(payload['minimumDepositAmount']).toBeUndefined();
    expect(payload['minimumDepositTerm']).toBeUndefined();
    expect(payload['interestRateChart']).toBeUndefined();

    const fixed = new Product({
      categoryClass: 'FIXED_TENOR',
      unitPrice: 10,
      minimumDepositAmount: 5000,
    });
    expect(fixed.toCreatePayload()['unitPrice']).toBeUndefined();
    expect(fixed.toCreatePayload()['minimumDepositAmount']).toBeDefined();
  });
});

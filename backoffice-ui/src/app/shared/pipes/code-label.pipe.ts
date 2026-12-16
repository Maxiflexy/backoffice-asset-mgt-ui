import { Pipe, PipeTransform } from '@angular/core';
import {
  CATEGORY_CLASS_LABELS,
  CATEGORY_NAME_LABELS,
  humanizeCode,
} from '../../core/models/class/product-category.model';

/** Explicit display names for codes whose title-cased form reads wrong. */
const CODE_LABELS: Record<string, string> = {
  ...CATEGORY_CLASS_LABELS,
  ...CATEGORY_NAME_LABELS,
};

/**
 * Turns an enum-style code (FIXED_TENOR, MONEY_MARKET_FUNDS...) into a
 * readable label ("Fixed Tenor", "Money Market Funds"). Values that are
 * already human-readable (contain lowercase letters) are returned untouched.
 */
export function codeLabel(value: string | null | undefined): string {
  if (!value) {
    return '';
  }
  const str = String(value).trim();
  return CODE_LABELS[str] || humanizeCode(str);
}

@Pipe({
  name: 'codeLabel',
})
export class CodeLabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return codeLabel(value);
  }
}

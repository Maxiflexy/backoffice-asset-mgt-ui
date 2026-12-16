import { Pipe, PipeTransform } from '@angular/core';

/**
 * Masks all but the last `visible` characters of a sensitive value
 * (BVN, NIN, account numbers...), e.g. 22212343699 -> ******3699.
 */
@Pipe({
  name: 'mask',
})
export class MaskPipe implements PipeTransform {
  transform(value: string | null | undefined, visible = 4, maskLength = 6): string {
    if (!value) {
      return '';
    }
    const str = String(value);
    if (str.length <= visible) {
      return '*'.repeat(str.length);
    }
    return '*'.repeat(maskLength) + str.slice(-visible);
  }
}

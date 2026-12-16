import { Component, inject } from '@angular/core';
import { CustomerKycDetailContext } from '../../customer-kyc-detail-context.service';
import { StringHelper } from '../../../../../core/helpers/strings-helper';

@Component({
  selector: 'app-id-and-bank-information',
  imports: [],
  templateUrl: './id-and-bank-information.html',
  styleUrl: './id-and-bank-information.scss',
})
export class IdAndBankInformation {
  readonly context = inject(CustomerKycDetailContext);

  formatLabel(value?: string): string {
    return value ? StringHelper.toTitleCase(StringHelper.removeUnderScore(value)) : '—';
  }
}

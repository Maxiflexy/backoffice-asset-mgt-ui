import { Component, inject } from '@angular/core';
import { CustomerKycDetailContext } from '../../customer-kyc-detail-context.service';
import { StringHelper } from '../../../../../core/helpers/strings-helper';

@Component({
  selector: 'app-employment-information',
  imports: [],
  templateUrl: './employment-information.html',
  styleUrl: './employment-information.scss',
})
export class EmploymentInformation {
  readonly context = inject(CustomerKycDetailContext);

  formatLabel(value?: string): string {
    return value ? StringHelper.toTitleCase(StringHelper.removeUnderScore(value)) : '—';
  }
}

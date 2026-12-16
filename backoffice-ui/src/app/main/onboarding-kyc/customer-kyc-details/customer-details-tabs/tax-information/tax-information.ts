import { Component, inject } from '@angular/core';
import { CustomerKycDetailContext } from '../../customer-kyc-detail-context.service';

@Component({
  selector: 'app-tax-information',
  imports: [],
  templateUrl: './tax-information.html',
  styleUrl: './tax-information.scss',
})
export class TaxInformation {
  readonly context = inject(CustomerKycDetailContext);
}

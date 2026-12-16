import { Component, inject } from '@angular/core';
import { CustomerKycDetailContext } from '../../customer-kyc-detail-context.service';

@Component({
  selector: 'app-next-of-kin-information',
  imports: [],
  templateUrl: './next-of-kin-information.html',
  styleUrl: './next-of-kin-information.scss',
})
export class NextOfKinInformation {
  readonly context = inject(CustomerKycDetailContext);
}

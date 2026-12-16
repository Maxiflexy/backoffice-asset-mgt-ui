import { Component, inject } from '@angular/core';
import { CustomerKycDetailContext } from '../../customer-kyc-detail-context.service';

@Component({
  selector: 'app-investment-experience',
  imports: [],
  templateUrl: './investment-experience.html',
  styleUrl: './investment-experience.scss',
})
export class InvestmentExperience {
  readonly context = inject(CustomerKycDetailContext);
}

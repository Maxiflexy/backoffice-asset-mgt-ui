import { Component, inject } from '@angular/core';
import { CustomerKycDetailContext } from '../../customer-kyc-detail-context.service';

@Component({
  selector: 'app-personal-information',
  imports: [],
  templateUrl: './personal-information.html',
  styleUrl: './personal-information.scss',
})
export class PersonalInformation {
  readonly context = inject(CustomerKycDetailContext);
}

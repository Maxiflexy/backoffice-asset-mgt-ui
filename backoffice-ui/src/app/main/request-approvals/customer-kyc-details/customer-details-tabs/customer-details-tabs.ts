import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ITab, TabWizardComponent } from '../../../../shared/components/tab-wizard/tab-wizard';

@Component({
  selector: 'app-customer-details-tabs',
  imports: [RouterModule, TabWizardComponent],
  templateUrl: './customer-details-tabs.html',
  styleUrl: './customer-details-tabs.scss',
})
export class CustomerDetailsTabs {
  tabs: ITab[] = [
    {
      name: 'Personal information',
      route: 'personal-information',
      show: true,
    },
    {
      name: 'Employment information',
      route: 'employment-information',
      show: true,
    },
    {
      name: 'Next of kin information',
      route: 'next-of-kin-information',
      show: true,
    },
    {
      name: 'Investment experience',
      route: 'investment-experience',
      show: true,
    },
    {
      name: 'Tax information',
      route: 'tax-information',
      show: true,
    },
    {
      name: 'KYC & bank information',
      route: 'kyc-and-bank-information',
      show: true,
    },
  ];
}

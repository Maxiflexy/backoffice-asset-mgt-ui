import { Routes } from '@angular/router';
import { CustomerKycDetails } from './customer-kyc-details';

export const CustomerKycDetailsRoutes: Routes = [
  {
    path: '',
    component: CustomerKycDetails,
    children: [
      {
        path: '',
        redirectTo: 'personal-information',
        pathMatch: 'full',
      },
      {
        path: 'personal-information',
        loadComponent: () =>
          import('./customer-details-tabs/personal-information/personal-information').then(
            (m) => m.PersonalInformation,
          ),
      },
      {
        path: 'employment-information',
        loadComponent: () =>
          import('./customer-details-tabs/employment-information/employment-information').then(
            (m) => m.EmploymentInformation,
          ),
      },
      {
        path: 'next-of-kin-information',
        loadComponent: () =>
          import('./customer-details-tabs/next-of-kin-information/next-of-kin-information').then(
            (m) => m.NextOfKinInformation,
          ),
      },
      {
        path: 'investment-experience',
        loadComponent: () =>
          import('./customer-details-tabs/investment-experience/investment-experience').then(
            (m) => m.InvestmentExperience,
          ),
      },
      {
        path: 'tax-information',
        loadComponent: () =>
          import('./customer-details-tabs/tax-information/tax-information').then(
            (m) => m.TaxInformation,
          ),
      },
      {
        path: 'kyc-and-bank-information',
        loadComponent: () =>
          import('./customer-details-tabs/kyc-and-bank-information/kyc-and-bank-information').then(
            (m) => m.KycAndBankInformation,
          ),
      },
      {
        path: '**',
        redirectTo: 'personal-information',
        pathMatch: 'full',
      },
    ],
  },
];

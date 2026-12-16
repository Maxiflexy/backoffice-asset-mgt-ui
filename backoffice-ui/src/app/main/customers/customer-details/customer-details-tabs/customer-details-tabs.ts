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
      name: 'Portfolio',
      route: 'portfolio',
      show: true,
    },
    {
      name: 'Liquidations',
      route: 'liquidations',
      show: true,
    },
    {
      name: 'Investment Purchases',
      route: 'investment-purchases',
      show: true,
    },
    {
      name: 'Transactions',
      route: 'transactions',
      show: true,
    },
    {
      name: 'Emergency Contacts',
      route: 'emergency-contact',
      show: true,
    },
    {
      name: 'Audit Trails',
      route: 'audit-trails',
      show: true,
    },
    {
      name: 'Limits',
      route: 'limits',
      show: true,
    },
  ];
}

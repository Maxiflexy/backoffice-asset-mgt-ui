import { Component, inject } from '@angular/core';
import { ITab, TabWizardComponent } from '../../shared/components/tab-wizard/tab-wizard';
import { RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-transactions',
  imports: [TabWizardComponent, RouterOutlet],
  templateUrl: './transactions.html',
  styleUrl: './transactions.scss',
})
export class Transactions {
  tabs: ITab[] = [
    {
      name: 'All Transactions',
      route: 'all-transactions',
      show: true,
    },
    {
      name: 'Investment purchases',
      route: 'investment-purchases',
      show: true,
    },
    {
      name: 'Liquidations',
      route: 'liquidations',
      show: true,
    },
  ];

  private readonly dialog = inject(MatDialog);
}

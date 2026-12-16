import { Component, inject } from '@angular/core';
import { ITab, TabWizardComponent } from '../../../shared/components/tab-wizard/tab-wizard';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [TabWizardComponent, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  tabs: ITab[] = [
    {
      name: 'Pending',
      route: 'pending',
      show: true,
    },
    {
      name: 'Approved',
      route: 'approved',
      show: true,
    },
    {
      name: 'Declined',
      route: 'declined',
      show: true,
    },
    {
      name: 'Failed',
      route: 'failed',
      show: true,
    },
  ];
}

import { Component, signal } from '@angular/core';

import { FilterHeaderComponent } from '../../../../shared/components/filter-header/filter-header';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { statuses } from '../../../../core/models/class/customer-kyc.model';
import { CustomTab } from '../../../../shared/components/custom-tabs/custom-tab/custom-tab';
import { CustomTabs } from '../../../../shared/components/custom-tabs/custom-tabs';
import { RequestTable } from './components/request-table/request-table';

@Component({
  selector: 'app-update-requests',
  imports: [
    FilterHeaderComponent,
    CommonModule,
    MatIconModule,
    MatMenuModule,
    CustomTabs,
    CustomTab,
    RequestTable,
  ],
  templateUrl: './update-requests.html',
  styleUrl: './update-requests.scss',
})
export class UpdateRequests {
  status = statuses;
  searchTerm = signal('');

  handleFilterByName(searchTerm: string) {
    this.searchTerm.set(searchTerm || '');
  }
}

import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FilterHeaderComponent } from '../../../shared/components/filter-header/filter-header';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { CustomTabs } from '../../../shared/components/custom-tabs/custom-tabs';
import { CustomTab } from '../../../shared/components/custom-tabs/custom-tab/custom-tab';
import { DisbursementTable } from '../components/disbursement-table/disbursement-table';
import { statuses } from '../../../core/models/class/disbursement.model';

@Component({
  selector: 'app-list',
  imports: [
    FilterHeaderComponent,
    CommonModule,
    MatIconModule,
    MatMenuModule,
    CustomTabs,
    CustomTab,
    DisbursementTable,
  ],
  templateUrl: './list.html',
  styleUrl: './list.scss',
})
export class List {
  status = statuses;
  searchTerm = signal('');

  handleFilterByName(searchTerm: string) {
    this.searchTerm.set(searchTerm || '');
  }

  private readonly router = inject(Router);

  viewUserDetails() {
    this.router.navigate(['/app/disbursement/details']);
  }
}

import { Component, inject, OnInit } from '@angular/core';
import { FilterHeaderComponent } from '../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../shared/components/custom-table/custom-table';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { AuditTrailDetails } from './components/audit-trail-details/audit-trail-details';
import { AuditLogsService } from '../../shared/services/audit-logs.service';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../shared/components/custom-empty-state/custom-empty-state.component';
import { PagedRequest } from '../../core/api/paged-request';
import { BaseTableComponent } from '../../shared/ui-elements/base-table/base-table-component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { MomentDatePipe } from '../../shared/pipes/moment-date.pipe';
import { PaginationComponent } from '../../shared/ui-elements/pagination/pagination.component';
import { AuditTrial } from '../../core/models/class/audit-trial.model';
import { RemoveUnderscorePipe } from '../../shared/pipes/remove-underscore.pipe';

@Component({
  selector: 'app-audit-trail',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    MomentDatePipe,
    CustomEmptyStateComponent,
    PaginationComponent,
    RemoveUnderscorePipe,
  ],
  templateUrl: './audit-trail.html',
  styleUrl: './audit-trail.scss',
})
export class AuditTrail extends BaseTableComponent<AuditTrial> implements OnInit {
  selectOptions = {
    title: 'Limit Scope',
    options: [
      {
        title: 'Status',
        formTitle: 'status',
        options: ['ACTIVE', 'INACTIVE'],
      },
    ],
  };
  filterRequest = false;
  filterOption: any = {};
  searchData: any;

  tableRequest: PagedRequest & { searchTerm?: string } = new PagedRequest();

  private readonly auditLogsService = inject(AuditLogsService);
  private readonly dialog = inject(MatDialog);

  emptyState!: EmptyStateModel;

  ngOnInit(): void {
    this.getAllData();
  }

  getAllData() {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.auditLogsService.getAuditLogs(this.tableRequest);
    };

    this.loadData();
  }

  setEmptyStateData() {
    this.emptyState = {
      title: 'It looks pretty empty here... ',
      subtitle: 'There are no audit logs yet. They’d appear here.',
    };
  }

  viewDetails(audit: AuditTrial) {
    this.dialog.open(AuditTrailDetails, {
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      data: { audit },
    });
  }

  handleFilterByName(searchTerm: string) {
    // Actions are stored as SNAKE_CASE (e.g. APPROVE_REQUEST) and the API
    // LIKE-matches the term - '_' is a single-char wildcard there, so
    // "approve request" still matches while emails/IDs are unaffected.
    this.tableRequest.searchTerm = searchTerm?.trim().replace(/\s+/g, '_') || '';
    this.page = 0;
    this.loadData();
  }
}

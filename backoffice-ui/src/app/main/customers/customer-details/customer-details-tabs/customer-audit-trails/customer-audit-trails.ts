import { RemoveUnderscorePipe } from '../../../../../shared/pipes/remove-underscore.pipe';
import { Component, inject, OnInit } from '@angular/core';
import { FilterHeaderComponent } from '../../../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../../../shared/components/custom-table/custom-table';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { AuditTrailDetails } from '../../../../audit-trail/components/audit-trail-details/audit-trail-details';
import { BaseTableComponent } from '../../../../../shared/ui-elements/base-table/base-table-component';
import { AuditTrial } from '../../../../../core/models/class/audit-trial.model';
import { CustomerService } from '../../../../../shared/services/customer.service';
import { ActivatedRoute, Router } from '@angular/router';
import { PagedRequest } from '../../../../../core/api/paged-request';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { MomentDatePipe } from '../../../../../shared/pipes/moment-date.pipe';
import { PaginationComponent } from '../../../../../shared/ui-elements/pagination/pagination.component';

@Component({
  selector: 'app-customer-audit-trails',
  imports: [
    RemoveUnderscorePipe,
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    MomentDatePipe,
    CustomEmptyStateComponent,
    PaginationComponent,
  ],
  templateUrl: './customer-audit-trails.html',
  styleUrl: './customer-audit-trails.scss',
})
export class CustomerAuditTrails extends BaseTableComponent<AuditTrial> implements OnInit {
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

  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  public readonly customerService = inject(CustomerService);

  tableRequest: PagedRequest & { searchTerm?: string } = new PagedRequest();

  customerId!: string;
  emptyState!: EmptyStateModel;

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.customerId = params['id'];
      if (this.customerId) {
        this.getAllData();
      } else {
        this.goBack();
      }
    });
  }

  goBack() {
    this.router.navigate(['/app/customers/home']);
  }

  getAllData() {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.customerService.getCustomerAudit(this.customerId, this.tableRequest);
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
  handleFileSelect(param: any) {}
}

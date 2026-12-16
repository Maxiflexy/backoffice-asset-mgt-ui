import { Component, inject, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomTableComponent } from '../../../../../../shared/components/custom-table/custom-table';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { PaginationComponent } from '../../../../../../shared/ui-elements/pagination/pagination.component';
import { PagedRequest } from '../../../../../../core/api/paged-request';
import { BaseTableComponent } from '../../../../../../shared/ui-elements/base-table/base-table-component';
import { CustomerKycService } from '../../../../../../shared/services/customer-kyc.service';
import { CustomerKyc, kycStepColor } from '../../../../../../core/models/class/customer-kyc.model';
import { StringHelper } from '../../../../../../core/helpers/strings-helper';

/**
 * One status-filtered table, reused for the Pending/Approved/Declined tabs -
 * pass the real `status` value to filter by via the [status] input. Search
 * is driven by the parent (KycVerification) so it can sit on the same row
 * as the tab buttons - passed down via [searchTerm].
 */
@Component({
  selector: 'app-kyc-status-table',
  imports: [
    CustomTableComponent,
    MatIconModule,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
    PaginationComponent,
    DatePipe,
  ],
  templateUrl: './kyc-status-table.html',
  styleUrl: './kyc-status-table.scss',
})
export class KycStatusTable extends BaseTableComponent<CustomerKyc> implements OnInit, OnChanges {
  @Input({ required: true }) status!: string;
  @Input() searchTerm = '';

  tableRequest: PagedRequest & { status?: string; searchTerm?: string } = new PagedRequest();
  emptyState!: EmptyStateModel;

  private initialized = false;
  private readonly router = inject(Router);
  private readonly customerKycService = inject(CustomerKycService);

  ngOnInit(): void {
    this.emptyState = new EmptyStateModel({
      title: 'It looks pretty empty here...',
      subtitle: 'There are no KYC records here yet. They’d appear here.',
    });
    this.tableRequest.status = this.status;
    this.tableRequest.searchTerm = this.searchTerm;
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.customerKycService.getCustomerKycList(this.tableRequest);
    };
    this.loadData();
    this.initialized = true;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['searchTerm'] && !changes['searchTerm'].isFirstChange() && this.initialized) {
      this.tableRequest.searchTerm = this.searchTerm;
      this.page = 0;
      this.loadData();
    }
  }

  // Backend enum-style strings (e.g. EMPLOYMENT_INFORMATION) - title-cased for display.
  formatLabel(value?: string): string {
    return value ? StringHelper.toTitleCase(StringHelper.removeUnderScore(value)) : '—';
  }

  // Same color the Legend uses for this step, so a row's "KYC Progress" dot
  // matches the checkpoint it names.
  stepColor(step?: string): string {
    return kycStepColor(step);
  }

  // No timestamp field exists on the customer-kyc record for a generic
  // "Date" column - this is the closest best-effort activity timestamp.
  activityDate(row: CustomerKyc): string {
    return row.faceMatchedAt || row.identityOtpVerifiedAt || '';
  }

  viewCustomer(row: CustomerKyc) {
    this.router.navigate(['/app/onboarding-kyc/customer-kyc-details'], {
      queryParams: { id: row.customerUserId },
    });
  }
}

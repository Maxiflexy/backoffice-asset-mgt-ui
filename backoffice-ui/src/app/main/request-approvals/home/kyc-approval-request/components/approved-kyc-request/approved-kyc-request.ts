import { Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { FilterHeaderComponent } from '../../../../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../../../../shared/components/custom-table/custom-table';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { PaginationComponent } from '../../../../../../shared/ui-elements/pagination/pagination.component';
import { PagedRequest } from '../../../../../../core/api/paged-request';
import { BaseTableComponent } from '../../../../../../shared/ui-elements/base-table/base-table-component';
import { RequestApprovalService } from '../../../../../../shared/services/request-approval.service';
import { RequestApprovalResponse } from '../../../../../../core/models/class/request-approval.model';

@Component({
  selector: 'app-approved-kyc-request',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    MatIconModule,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
    PaginationComponent,
    DatePipe,
  ],
  templateUrl: './approved-kyc-request.html',
  styleUrl: './approved-kyc-request.scss',
})
export class ApprovedKycRequest extends BaseTableComponent<RequestApprovalResponse> implements OnInit {
  // COMPLETED is the confirmed enum value closest to "approved and done" -
  // there's no literal APPROVED value in the given status enum.
  tableRequest: PagedRequest & { status?: string; searchTerm?: string } = new PagedRequest();
  emptyState!: EmptyStateModel;

  private readonly router = inject(Router);
  private readonly requestApprovalService = inject(RequestApprovalService);

  ngOnInit(): void {
    this.emptyState = new EmptyStateModel({
      title: 'It looks pretty empty here...',
      subtitle: 'There are no approved requests yet. They’d appear here.',
    });
    this.tableRequest.status = 'COMPLETED';
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.requestApprovalService.getTreatedRequests(this.tableRequest);
    };
    this.loadData();
  }

  viewUserDetails(id: string) {
    this.router.navigate(['/app/request-approvals/customer-kyc-details'], { queryParams: { id } });
  }

  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm;
    this.page = 0;
    this.loadData();
  }

  handleFileSelect(param: any) {}
}

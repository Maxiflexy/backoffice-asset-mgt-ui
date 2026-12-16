import { Component, effect, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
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
import { RequestApprovalStore } from '../../../../../../store/request-approval/request-approval.store';
import { DeclineARequest } from '../../../../components/decline-a-request/decline-a-request';
import { RequestApprovalResponse } from '../../../../../../core/models/class/request-approval.model';

@Component({
  selector: 'app-pending-kyc-request',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    MatIconModule,
    MatMenuModule,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
    PaginationComponent,
    DatePipe,
  ],
  templateUrl: './pending-kyc-request.html',
  styleUrl: './pending-kyc-request.scss',
})
export class PendingKycRequest extends BaseTableComponent<RequestApprovalResponse> implements OnInit {
  // No enum was given for `requestType`, and status is implicit for this
  // dedicated /pending endpoint - nothing meaningful left to scope-filter by.
  tableRequest: PagedRequest & { requestType?: string; searchTerm?: string } = new PagedRequest();
  emptyState!: EmptyStateModel;

  readonly requestApprovalStore = inject(RequestApprovalStore);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly requestApprovalService = inject(RequestApprovalService);

  constructor() {
    super();
    // Refresh this list once an approve/decline against one of its own rows succeeds.
    effect(() => {
      if (this.requestApprovalStore.approvingSuccess() || this.requestApprovalStore.decliningSuccess()) {
        this.loadData();
        this.requestApprovalStore.resetSuccessState();
      }
    });
  }

  ngOnInit(): void {
    this.emptyState = new EmptyStateModel({
      title: 'It looks pretty empty here...',
      subtitle: 'There are no pending requests yet. They’d appear here.',
    });
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.requestApprovalService.getPendingRequests(this.tableRequest);
    };
    this.loadData();
  }

  viewUserDetails(id: string) {
    this.router.navigate(['/app/request-approvals/customer-kyc-details'], { queryParams: { id } });
  }

  approve(id: string) {
    this.requestApprovalStore.approveApprovalRequest(id);
  }

  decline(id: string) {
    this.dialog.open(DeclineARequest, {
      data: { id },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });
  }

  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm;
    this.page = 0;
    this.loadData();
  }

  handleFileSelect(param: any) {}
}

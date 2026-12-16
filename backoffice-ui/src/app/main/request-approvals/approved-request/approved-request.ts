import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { FilterHeaderComponent } from '../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../shared/components/custom-table/custom-table';
import { PagedRequest } from '../../../core/api/paged-request';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../shared/components/custom-empty-state/custom-empty-state.component';
import { RequestApprovalService } from '../../../shared/services/request-approval.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BaseTableComponent } from '../../../shared/ui-elements/base-table/base-table-component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { PaginationComponent } from '../../../shared/ui-elements/pagination/pagination.component';
import {
  RequestApprovalResponse,
  RequestStatus,
} from '../../../core/models/class/request-approval.model';

@Component({
  selector: 'app-approved-request',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    MatMenuModule,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
    PaginationComponent,
  ],
  templateUrl: './approved-request.html',
  styleUrl: './approved-request.scss',
})
export class ApprovedRequest extends BaseTableComponent<RequestApprovalResponse> {
  tableRequest: PagedRequest = new PagedRequest();
  emptyState!: EmptyStateModel;

  private readonly dialog = inject(MatDialog);
  private readonly requestApprovalService = inject(RequestApprovalService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  /**
   * This list doubles as the "Failed" tab (route data `status:
   * COMPLETED_WITH_ERROR`) - requests that were approved but whose execution
   * failed would otherwise disappear from every tab.
   */
  readonly status: string = this.route.snapshot.data?.['status'] || RequestStatus.COMPLETED;
  readonly isFailedList = this.status === RequestStatus.COMPLETED_WITH_ERROR;

  ngOnInit(): void {
    this.getAllData();
  }

  getAllData() {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.requestApprovalService.getTreatedRequests({
        ...this.tableRequest,
        status: this.status,
      });
    };

    this.loadData();
  }

  setEmptyStateData() {
    this.emptyState = {
      title: 'It looks pretty empty here... ',
      subtitle: this.isFailedList
        ? 'There are no failed requests. Approved requests that fail to apply would appear here.'
        : 'There are no approved requests yet. They’d appear here.',
    };
  }
  viewUserDetails(id: string) {
    this.router.navigate(['/app/request-approvals/approval-details'], { queryParams: { id } });
  }

  handleFilterByName(data: string) {
    this.setEmptyStateData();
    const searchTerm = data.trim();

    if (searchTerm) {
      this.loadingData.set(true);
      this.loadDataCallBack = (page: number, pageSize: number) => {
        this.tableRequest.pageNumber = page;
        this.tableRequest.pageSize = pageSize;

        return this.requestApprovalService.getTreatedRequests({
          searchTerm,
          ...this.tableRequest,
          status: this.status,
        });
      };

      this.loadData();
    } else {
      this.getAllData();
    }
  }
}

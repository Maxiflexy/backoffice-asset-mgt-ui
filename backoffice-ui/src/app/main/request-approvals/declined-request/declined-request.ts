import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { FilterHeaderComponent } from '../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../shared/components/custom-table/custom-table';
import { BaseTableComponent } from '../../../shared/ui-elements/base-table/base-table-component';
import {
  RequestApprovalResponse,
  RequestStatus,
} from '../../../core/models/class/request-approval.model';
import { PagedRequest } from '../../../core/api/paged-request';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../shared/components/custom-empty-state/custom-empty-state.component';
import { RequestApprovalService } from '../../../shared/services/request-approval.service';
import { Router } from '@angular/router';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';

@Component({
  selector: 'app-declined-request',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    MatMenuModule,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
  ],
  templateUrl: './declined-request.html',
  styleUrl: './declined-request.scss',
})
export class DeclinedRequest extends BaseTableComponent<RequestApprovalResponse> {
  tableRequest: PagedRequest = new PagedRequest();
  emptyState!: EmptyStateModel;

  private readonly requestApprovalService = inject(RequestApprovalService);
  private readonly router = inject(Router);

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
        status: RequestStatus.DECLINED,
      });
    };

    this.loadData();
  }

  setEmptyStateData() {
    this.emptyState = {
      title: 'It looks pretty empty here... ',
      subtitle: 'There are no declined requests yet. They’d appear here.',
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
          status: RequestStatus.DECLINED,
        });
      };

      this.loadData();
    } else {
      this.getAllData();
    }
  }
}

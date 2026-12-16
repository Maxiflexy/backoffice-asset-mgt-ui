import { Component, effect, inject } from '@angular/core';
import { FilterHeaderComponent } from '../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../shared/components/custom-table/custom-table';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { PagedRequest } from '../../../core/api/paged-request';
import { RequestApprovalService } from '../../../shared/services/request-approval.service';
import {
  EmptyStateModel,
  CustomEmptyStateComponent,
} from '../../../shared/components/custom-empty-state/custom-empty-state.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { PaginationComponent } from '../../../shared/ui-elements/pagination/pagination.component';
import { Router } from '@angular/router';
import { BaseTableComponent } from '../../../shared/ui-elements/base-table/base-table-component';
import { RequestApprovalResponse } from '../../../core/models/class/request-approval.model';
import { RequestApprovalStore } from '../../../store/request-approval/request-approval.store';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { DeclineARequest } from '../components/decline-a-request/decline-a-request';
import { FeatureDisplayDirective } from '../../../shared/directives/feature-display.directive';
import { PERMISSIONS } from '../../../core/constants/permissions.constant';

@Component({
  selector: 'app-pending-request',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    MatMenuModule,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
    PaginationComponent,
    FeatureDisplayDirective,
  ],
  templateUrl: './pending-request.html',
  styleUrl: './pending-request.scss',
})
export class PendingRequest extends BaseTableComponent<RequestApprovalResponse> {
  tableRequest: PagedRequest = new PagedRequest();
  emptyState!: EmptyStateModel;

  private readonly dialog = inject(MatDialog);
  private readonly requestApprovalService = inject(RequestApprovalService);
  private readonly router = inject(Router);
  requestApprovalStore = inject(RequestApprovalStore);

  permissions = PERMISSIONS;

  constructor() {
    super();

    effect(() => {
      if (this.requestApprovalStore.approvingSuccess()) {
        this.getAllData();
        this.dialog.closeAll();
        this.openSuccessDialog();
        this.requestApprovalStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.getAllData();
  }

  getAllData() {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.requestApprovalService.getPendingRequests(this.tableRequest);
    };

    this.loadData();
  }

  setEmptyStateData() {
    this.emptyState = {
      title: 'It looks pretty empty here... ',
      subtitle: 'There are no pending requests yet. They’d appear here.',
    };
  }

  viewUserDetails(id: string) {
    this.router.navigate(['/app/request-approvals/approval-details'], { queryParams: { id } });
  }

  approve(id: string) {
    this.requestApprovalStore.approveApprovalRequest(id);
  }

  openDeclineDialog(id: string) {
    const dialogRef = this.dialog.open(DeclineARequest, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: { id },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === 'success') {
        this.getAllData();
      }
    });
  }

  openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request approved',
        description: `You have successfully approved a request.`,
        icon: 'check-gold',
        btnText: 'Okay, got it',
        callback: () => {
          this.dialog.closeAll();
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });
  }
  handleFilterByName(data: string) {
    this.setEmptyStateData();
    const searchTerm = data.trim();

    if (searchTerm) {
      this.loadingData.set(true);
      this.loadDataCallBack = (page: number, pageSize: number) => {
        this.tableRequest.pageNumber = page;
        this.tableRequest.pageSize = pageSize;

        return this.requestApprovalService.getPendingRequests({
          searchTerm,
          ...this.tableRequest,
        });
      };

      this.loadData();
    } else {
      this.getAllData();
    }
  }
}

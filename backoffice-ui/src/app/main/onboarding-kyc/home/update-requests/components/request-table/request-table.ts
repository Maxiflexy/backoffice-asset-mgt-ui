import { Component, inject, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { BaseTableComponent } from '../../../../../../shared/ui-elements/base-table/base-table-component';
import { CustomerBankInfo } from '../../../../../../core/models/class/customer-kyc.model';
import { PagedRequest } from '../../../../../../core/api/paged-request';
import { MatDialog } from '@angular/material/dialog';
import { CustomerService } from '../../../../../../shared/services/customer.service';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { BankUpdateDetails } from '../bank-update-details/bank-update-details';
import { CustomTableComponent } from '../../../../../../shared/components/custom-table/custom-table';
import { NgxSkeletonLoaderComponent } from 'ngx-skeleton-loader';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MomentDatePipe } from '../../../../../../shared/pipes/moment-date.pipe';
import { PaginationComponent } from '../../../../../../shared/ui-elements/pagination/pagination.component';
import { MatMenuModule } from '@angular/material/menu';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-request-table',
  imports: [
    CustomTableComponent,
    NgxSkeletonLoaderComponent,
    MatIconModule,
    CommonModule,
    MomentDatePipe,
    CustomEmptyStateComponent,
    PaginationComponent,
    MatMenuModule,
  ],
  templateUrl: './request-table.html',
  styleUrl: './request-table.scss',
})
export class RequestTable
  extends BaseTableComponent<CustomerBankInfo>
  implements OnInit, OnChanges, OnDestroy
{
  @Input({ required: true }) status!: string;
  @Input() searchTerm = '';

  tableRequest: PagedRequest & { status?: string; searchTerm?: string } = new PagedRequest();

  private readonly dialog = inject(MatDialog);
  private readonly customerService = inject(CustomerService);
  private readonly cancelPendingRequest$ = new Subject<void>();
  private initialized = false;

  emptyState!: EmptyStateModel;

  ngOnInit(): void {
    this.getAllData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['searchTerm'] && !changes['searchTerm'].isFirstChange() && this.initialized) {
      this.tableRequest.searchTerm = this.searchTerm;
      this.page = 0;
      this.loadData();
    }
  }

  getAllData() {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: any, pageSize: any) => {
      // Abort previous in-flight request before starting a new one
      this.cancelPendingRequest$.next();

      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      this.tableRequest.status = this.status;
      this.tableRequest.searchTerm = this.searchTerm;
      return this.customerService
        .getBankUpdateInfo(this.tableRequest)
        .pipe(takeUntil(this.cancelPendingRequest$));
    };

    this.initialized = true;

    this.loadData();
  }

  setEmptyStateData() {
    this.emptyState = {
      title: 'No update requests yet',
      subtitle: 'Customer Bank update requests will show up here.',
    };
  }

  viewMoreInfo(bankInfo: CustomerBankInfo) {
    this.dialog.open(BankUpdateDetails, {
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      data: { bankInfo },
    });
  }

  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm;
    this.page = 0;
    this.loadData();
  }

  ngOnDestroy(): void {
    this.cancelPendingRequest$.next();
    this.cancelPendingRequest$.complete();
  }
}

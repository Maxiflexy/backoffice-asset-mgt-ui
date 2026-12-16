import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { FilterHeaderComponent } from '../../../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../../../shared/components/custom-table/custom-table';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { PaginationComponent } from '../../../../../shared/ui-elements/pagination/pagination.component';
import { BaseTableComponent } from '../../../../../shared/ui-elements/base-table/base-table-component';
import { CustomerService } from '../../../../../shared/services/customer.service';
import { MomentDatePipe } from '../../../../../shared/pipes/moment-date.pipe';
import {
  TransactionFilter,
  TransactionRequest,
  TransactionResponse,
  TransactionStatus,
} from '../../../../../core/models/class/transaction.model';
import { TransactionDetails } from '../../../../transactions/components/transaction-details/transaction-details';

@Component({
  selector: 'app-customer-investment-purchases',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
    PaginationComponent,
    MomentDatePipe,
  ],
  templateUrl: './customer-investment-purchases.html',
  styleUrl: './customer-investment-purchases.scss',
})
export class CustomerInvestmentPurchases
  extends BaseTableComponent<TransactionResponse>
  implements OnInit
{
  selectOptions = {
    title: 'Limit Scope',
    options: [
      {
        title: 'Status',
        formTitle: 'status',
        options: ['PENDING', 'SUCCESS', 'FAILED'],
      },
    ],
  };

  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly customerService = inject(CustomerService);

  readonly transactionStatus = TransactionStatus;
  tableRequest: TransactionRequest & { transactionType?: string } = new TransactionRequest();
  emptyState: EmptyStateModel = new EmptyStateModel({
    title: 'It looks pretty empty here...',
    subtitle: "There are no investment purchases yet. They'd appear here.",
  });
  customerId!: string;

  ngOnInit(): void {
    this.tableRequest.transactionType = TransactionFilter.INVESTMENT_PURCHASE;
    this.route.queryParams.subscribe((params) => {
      this.customerId = params['id'];
      if (!this.customerId) {
        return;
      }
      this.loadDataCallBack = (page: any, pageSize: any) => {
        this.tableRequest.pageNumber = page;
        this.tableRequest.pageSize = pageSize;
        return this.customerService.getCustomerTransactionById(this.customerId, this.tableRequest);
      };
      this.loadData();
    });
  }

  viewDetails(transaction: TransactionResponse) {
    this.dialog.open(TransactionDetails, {
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      data: { transaction },
    });
  }

  getTableDataByFilters(param: any) {
    this.tableRequest.status = param?.status;
    this.page = 0;
    this.loadData();
  }

  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm;
    this.page = 0;
    this.loadData();
  }
}

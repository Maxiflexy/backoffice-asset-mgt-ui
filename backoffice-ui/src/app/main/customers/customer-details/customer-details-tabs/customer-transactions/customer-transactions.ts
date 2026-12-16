import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FilterHeaderComponent } from '../../../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../../../shared/components/custom-table/custom-table';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerService } from '../../../../../shared/services/customer.service';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { BaseTableComponent } from '../../../../../shared/ui-elements/base-table/base-table-component';
import {
  TransactionRequest,
  TransactionResponse,
  TransactionStatus,
} from '../../../../../core/models/class/transaction.model';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { MomentDatePipe } from '../../../../../shared/pipes/moment-date.pipe';
import { PaginationComponent } from '../../../../../shared/ui-elements/pagination/pagination.component';
import { MatMenuModule } from '@angular/material/menu';
import { TransactionDetails } from '../../../../transactions/components/transaction-details/transaction-details';
import { RemoveUnderscorePipe } from '../../../../../shared/pipes/remove-underscore.pipe';

@Component({
  selector: 'app-customer-transactions',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    MomentDatePipe,
    CustomEmptyStateComponent,
    PaginationComponent,
    MatMenuModule,
    RemoveUnderscorePipe,
  ],
  templateUrl: './customer-transactions.html',
  styleUrl: './customer-transactions.scss',
})
export class CustomerTransactions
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

  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  public readonly customerService = inject(CustomerService);

  emptyState!: EmptyStateModel;
  tableRequest!: TransactionRequest;
  customerId!: string;
  transactionStatus = TransactionStatus;

  constructor() {
    super();
    this.tableRequest = new TransactionRequest();
  }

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

  getAllData() {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.customerService.getCustomerTransactionById(this.customerId, this.tableRequest);
    };

    this.loadData();
  }

  setEmptyStateData() {
    this.emptyState = {
      title: 'It looks pretty empty here... ',
      subtitle: 'There are no transactions yet. They’d appear here.',
    };
  }

  goBack() {
    this.router.navigate(['/app/customers/home']);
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
    this.tableRequest.status = param.status;
    this.page = 0;
    this.loadData();
  }
  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm;
    this.page = 0;
    this.loadData();
  }
}

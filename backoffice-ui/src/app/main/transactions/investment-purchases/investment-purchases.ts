import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FilterHeaderComponent } from '../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../shared/components/custom-table/custom-table';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { TransactionDetails } from '../components/transaction-details/transaction-details';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { MomentDatePipe } from '../../../shared/pipes/moment-date.pipe';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../shared/components/custom-empty-state/custom-empty-state.component';
import { PaginationComponent } from '../../../shared/ui-elements/pagination/pagination.component';
import { MatMenuModule } from '@angular/material/menu';
import { BaseTableComponent } from '../../../shared/ui-elements/base-table/base-table-component';
import {
  TransactionFilter,
  TransactionRequest,
  TransactionResponse,
} from '../../../core/models/class/transaction.model';
import { CustomerService } from '../../../shared/services/customer.service';
import { RemoveUnderscorePipe } from '../../../shared/pipes/remove-underscore.pipe';
import { finalize, Subject, takeUntil } from 'rxjs';
import { DataService } from '../../../shared/services/data.service';
import { SnackBarService } from '../../../shared/services/snackbar.service';
import { StringHelper } from '../../../core/helpers/strings-helper';
import { DownloadHelper } from '../../../core/helpers/file-download-helper';
import { SNACKBAR_CLASSE } from '../../../core/constants/snackbar.constant';

@Component({
  selector: 'app-investment-purchases',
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
  templateUrl: './investment-purchases.html',
  styleUrl: './investment-purchases.scss',
})
export class InvestmentPurchases
  extends BaseTableComponent<TransactionResponse>
  implements OnInit, OnDestroy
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

  tableRequest!: TransactionRequest;

  private readonly dialog = inject(MatDialog);
  private readonly dataService = inject(DataService);
  private readonly snackbar = inject(SnackBarService);
  private readonly customerService = inject(CustomerService);

  emptyState!: EmptyStateModel;

  private readonly unsubscribe$ = new Subject<void>();

  constructor() {
    super();
    this.tableRequest = new TransactionRequest();
  }

  ngOnInit(): void {
    this.getAllData();
  }

  getAllData() {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.customerService.getCustomerTransaction({
        ...this.tableRequest,
        transactionType: TransactionFilter.INVESTMENT_PURCHASE,
      });
    };

    this.loadData();
  }

  setEmptyStateData() {
    this.emptyState = {
      title: 'It looks pretty empty here... ',
      subtitle: 'There are no investment purchases yet. They’d appear here.',
    };
  }

  viewUserDetails(transaction: TransactionResponse) {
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

  handleFileSelect() {
    if (this.dataService.exporting()) {
      return;
    }
    this.dataService.setExporting(true);

    this.customerService
      .exportTransaction(StringHelper.removeEmptyProperties(this.tableRequest))
      .pipe(
        takeUntil(this.unsubscribe$),
        finalize(() => {
          this.dataService.setExporting(false);
        }),
      )
      .subscribe({
        next: (res) => {
          DownloadHelper.saveBlobResponse(res);
          this.snackbar.openSnackBar('Transactions export successful', SNACKBAR_CLASSE.SUCCESS);
        },

        error: () => {
          this.snackbar.openSnackBar(`Export failed.`, SNACKBAR_CLASSE.ERROR);
        },
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}

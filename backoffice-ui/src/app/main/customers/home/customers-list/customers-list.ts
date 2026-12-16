import { Component, effect, inject, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FilterHeaderComponent } from '../../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../../shared/components/custom-table/custom-table';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { PaginationComponent } from '../../../../shared/ui-elements/pagination/pagination.component';
import { PagedRequest } from '../../../../core/api/paged-request';
import { CustomerService } from '../../../../shared/services/customer.service';
import { BaseTableComponent } from '../../../../shared/ui-elements/base-table/base-table-component';
import { Customer, CustomerStatus } from '../../../../core/models/class/customer.model';
import { MatMenuModule } from '@angular/material/menu';
import { CustomerStore } from '../../../../store/customer/customer.store';
import { DataService } from '../../../../shared/services/data.service';
import { MatDialog } from '@angular/material/dialog';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { ConfirmationModal } from '../../../../shared/components/confirmation-modal/confirmation-modal';
import { SNACKBAR_CLASSE, SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import { FeatureDisplayDirective } from '../../../../shared/directives/feature-display.directive';
import { PERMISSIONS } from '../../../../core/constants/permissions.constant';
import { DownloadHelper } from '../../../../core/helpers/file-download-helper';
import { finalize, Subject, takeUntil } from 'rxjs';
import { SnackBarService } from '../../../../shared/services/snackbar.service';

@Component({
  selector: 'app-customers-list',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
    PaginationComponent,
    MatMenuModule,
    FeatureDisplayDirective,
  ],
  templateUrl: './customers-list.html',
  styleUrl: './customers-list.scss',
})
export class CustomersList extends BaseTableComponent<Customer> implements OnInit, OnDestroy {
  selectOptions = {
    title: 'Limit Scope',
    options: [
      {
        title: 'Status',
        formTitle: 'status',
        options: ['ACTIVE', 'INACTIVE'],
      },
    ],
  };
  permissions = PERMISSIONS;
  tableRequest: PagedRequest & { active?: string; searchTerm?: string } = new PagedRequest();

  private readonly unsubscribe$ = new Subject<void>();

  private readonly router = inject(Router);
  private readonly customerService = inject(CustomerService);
  private readonly customerStore = inject(CustomerStore);
  private readonly dataService = inject(DataService);
  private readonly dialog = inject(MatDialog);
  private readonly snackbar = inject(SnackBarService);

  customerStatus = CustomerStatus;

  emptyState!: EmptyStateModel;

  constructor() {
    super();

    effect(() => {
      if (this.customerStore.toggleSuccess()) {
        this.dialog.closeAll();
        this.openSuccessDialog(
          'Request sent for approval',
          `You have successfully initiated status toggle for this customer, waiting approval.`,
        );
        this.dataService.sendData({ loading: false });
        this.customerStore.reset();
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
      return this.customerService.getCustomer(this.tableRequest);
    };

    this.loadData();
  }

  setEmptyStateData() {
    const isFiltered = !!(this.tableRequest?.searchTerm || this.tableRequest?.active);
    this.emptyState = isFiltered
      ? {
          title: 'No matching customers',
          subtitle: 'No customers match your search or filters. Try adjusting them.',
        }
      : {
          title: 'It looks pretty empty here... ',
          subtitle: 'There are no customers yet. They’d appear here.',
        };
  }

  viewCustomerDetails(id: string) {
    this.router.navigate(['/app/customers/customer-details'], { queryParams: { id } });
  }

  toggleCustomerStatus(customer: Customer): void {
    this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      width: '342px',
      data: {
        title: `${customer.status === 'ACTIVE' ? 'Disable' : 'Enable'} Customer?`,
        description: `You’re about to ${customer.status === 'ACTIVE' ? 'disable' : 'enable'} this customer.`,
        cancelBtnText: 'No, cancel',
        confirmBtnText: `Yes, ${customer.status === 'ACTIVE' ? 'disable' : 'enable'} customer`,
        callback: () => {
          this.customerStore.toggleCustomerStatus({
            id: customer.id,
            status: customer.status === 'ACTIVE' ? false : true,
          });
          this.dataService.sendData({ loading: true });
        },
      },
    });
  }

  openSuccessDialog(title: string, description: string) {
    this.dialog.open(SuccessModal, {
      data: {
        title,
        description,
        icon: SNACKBAR_ICON.MESSAGE,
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

  getTransactionFilters(param: any) {
    this.tableRequest.active = param.status;
    this.setEmptyStateData();
    this.page = 0;
    this.loadData();
  }

  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm;
    this.setEmptyStateData();
    this.page = 0;
    this.loadData();
  }

  handleFileSelect() {
    if (this.dataService.exporting()) {
      return;
    }
    this.dataService.setExporting(true);

    this.customerService
      .exportCustomer(this.tableRequest)
      .pipe(
        takeUntil(this.unsubscribe$),
        finalize(() => {
          this.dataService.setExporting(false);
        }),
      )
      .subscribe({
        next: (res) => {
          DownloadHelper.saveBlobResponse(res);
          this.snackbar.openSnackBar('Customers export successful', SNACKBAR_CLASSE.SUCCESS);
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

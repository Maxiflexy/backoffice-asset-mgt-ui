import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { FilterHeaderComponent } from '../../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../../shared/components/custom-table/custom-table';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckbox } from '@angular/material/checkbox';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { MatDialog } from '@angular/material/dialog';
import { BaseTableComponent } from '../../../../shared/ui-elements/base-table/base-table-component';
import {
  AssignMultipleUserGroup,
  Customer,
  CustomerStatus,
} from '../../../../core/models/class/customer.model';
import { PagedRequest } from '../../../../core/api/paged-request';
import { CustomerService } from '../../../../shared/services/customer.service';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { PaginationComponent } from '../../../../shared/ui-elements/pagination/pagination.component';
import { CustomerStore } from '../../../../store/customer/customer.store';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';

@Component({
  selector: 'app-customers-group-assigning',
  imports: [
    CustomBackButtonComponent,
    CustomButtonComponent,
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    MatCheckbox,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
    PaginationComponent,
  ],
  templateUrl: './customers-group-assigning.html',
  styleUrl: './customers-group-assigning.scss',
})
export class CustomersGroupAssigning extends BaseTableComponent<Customer> implements OnInit {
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

  filterRequest = false;
  filterOption: any = {};
  searchData: any;

  tableRequest: PagedRequest & { status?: string; searchTerm?: string } = new PagedRequest();

  selectedCustomerIds = signal<Set<string>>(new Set<string>());
  groupId: string = '';
  groupName: string = '';

  selectedCount = computed(() => this.selectedCustomerIds().size);

  private readonly router = inject(Router);
  private readonly customerService = inject(CustomerService);
  private readonly dialog = inject(MatDialog);
  readonly customerStore = inject(CustomerStore);
  private readonly route = inject(ActivatedRoute);

  customerStatus = CustomerStatus;
  emptyState!: EmptyStateModel;

  constructor() {
    super();

    effect(() => {
      if (this.customerStore.assignSuccess()) {
        this.openSuccessDialog();
        this.customerStore.reset();
      }
    });
  }

  isAllCurrentPageSelected(): boolean {
    if (!this.data || this.data.length === 0) {
      return false;
    }
    const selectedIds = this.selectedCustomerIds();
    return this.data.every((customer) => {
      const id = customer?.id;
      return id ? selectedIds.has(id) : false;
    });
  }

  isIndeterminate(): boolean {
    if (!this.data || this.data.length === 0) {
      return false;
    }
    const selectedIds = this.selectedCustomerIds();
    const pageSelectedCount = this.data.filter((customer) => {
      const id = customer?.id;
      return id ? selectedIds.has(id) : false;
    }).length;
    return pageSelectedCount > 0 && pageSelectedCount < this.data.length;
  }

  isSelected(customer: Customer): boolean {
    const id = customer?.id;
    if (!id) return false;
    return this.selectedCustomerIds().has(id);
  }

  toggleCustomer(customer: Customer, checked?: boolean): void {
    const id = customer?.id;
    if (!id) return;

    const ids = new Set(this.selectedCustomerIds());
    const shouldSelect = checked !== undefined ? checked : !ids.has(id);

    if (shouldSelect) {
      ids.add(id);
    } else {
      ids.delete(id);
    }

    this.selectedCustomerIds.set(ids);
  }

  toggleSelectAll(checked: boolean): void {
    if (!this.data || this.data.length === 0) return;

    const ids = new Set(this.selectedCustomerIds());

    this.data.forEach((customer) => {
      const id = customer?.id;
      if (id) {
        checked ? ids.add(id) : ids.delete(id);
      }
    });

    this.selectedCustomerIds.set(ids);
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      const name = params['name'];
      if (id && name) {
        this.groupId = id;
        this.groupName = name;
      } else {
        this.goBack();
      }
    });

    this.getAllData();
  }

  goBack() {
    this.router.navigate(['/app/customers/home/user-group']);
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
    this.emptyState = {
      title: 'It looks pretty empty here... ',
      subtitle: 'There are no customers yet. They’d appear here.',
    };
  }

  viewCustomerDetails() {
    this.router.navigate(['/app/customers/customer-details']);
  }

  openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent',
        description: `You have successfully sent a request to add customers to this user group. `,
        icon: SNACKBAR_ICON.MESSAGE,
        btnText: 'Okay, got it',
        callback: () => {
          this.dialog.closeAll();
          this.goBack();
        },
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });
  }
  addCustomer() {
    const request: AssignMultipleUserGroup = {
      userGroupId: this.groupId,
      customerIds: Array.from(this.selectedCustomerIds()),
    };
    this.customerStore.assignMultipleUserGroup(request);
  }

  getTransactionFilters(param: any) {}
  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm;
    this.page = 0;
    this.loadData();
  }
  handleFileSelect(param: any) {}
}

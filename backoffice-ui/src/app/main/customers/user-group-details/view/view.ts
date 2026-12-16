import { Component, effect, inject, OnInit } from '@angular/core';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { FilterHeaderComponent } from '../../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../../shared/components/custom-table/custom-table';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerStore } from '../../../../store/customer/customer.store';
import { Customer, CustomerStatus, UserGroup } from '../../../../core/models/class/customer.model';
import { NgxSkeletonLoaderComponent } from 'ngx-skeleton-loader';
import { BaseTableComponent } from '../../../../shared/ui-elements/base-table/base-table-component';
import { CustomerService } from '../../../../shared/services/customer.service';
import { UserGroupLimits } from '../user-group-limits/user-group-limits';
import {
  EmptyStateModel,
  CustomEmptyStateComponent,
} from '../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { PagedRequest } from '../../../../core/api/paged-request';
import { tap } from 'rxjs';

@Component({
  selector: 'app-view',
  imports: [
    CustomBackButtonComponent,
    CustomButtonComponent,
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderComponent,
    CustomEmptyStateComponent,
    UserGroupLimits,
  ],
  templateUrl: './view.html',
  styleUrl: './view.scss',
})
export class View extends BaseTableComponent<Customer> implements OnInit {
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

  tableRequest: PagedRequest & { searchTerm?: string } = new PagedRequest();

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  public readonly customerStore = inject(CustomerStore);
  private readonly customerService = inject(CustomerService);

  customerStatus = CustomerStatus;
  userGroupDetails!: UserGroup;
  emptyState!: EmptyStateModel;
  groupId!: string;

  constructor() {
    super();
    effect(() => {
      if (this.customerStore.successUserGroupById()) {
        const userGroup = this.customerStore.response();
        this.userGroupDetails = userGroup;
        this.customerStore.reset();
      }
    });
    this.loadingData.set(true);
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.groupId = id;
        this.customerStore.getCustomerUserGroupById(id);
        this.getAllData(id);
      } else {
        this.goBack();
      }
    });
  }

  goBack() {
    this.router.navigate(['/app/customers/home/user-group']);
  }

  getAllData(id: string) {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.customerService.getGroupCustomers(id, this.tableRequest).pipe(
        tap((e) => console.log(e))
      );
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

  addCustomer() {
    this.router.navigate(['/app/customers/user-group-details/assign-customer'], {
      queryParams: {
        id: this.userGroupDetails?.id,
        name: this.userGroupDetails?.name,
      },
    });
  }

  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm;
    this.page = 0;
    this.loadData();
  }
}

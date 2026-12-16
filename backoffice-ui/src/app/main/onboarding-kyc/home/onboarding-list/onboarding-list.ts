import { Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { FilterHeaderComponent } from '../../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../../shared/components/custom-table/custom-table';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { PaginationComponent } from '../../../../shared/ui-elements/pagination/pagination.component';
import { PagedRequest } from '../../../../core/api/paged-request';
import { BaseTableComponent } from '../../../../shared/ui-elements/base-table/base-table-component';
import { CustomerOnboardingService } from '../../../../shared/services/customer-onboarding.service';
import {
  CUSTOMER_ONBOARDING_STATUS_FILTER_OPTIONS,
  CustomerOnboarding,
} from '../../../../core/models/class/customer-onboarding.model';

@Component({
  selector: 'app-onboarding-list',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    MatIconModule,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
    PaginationComponent,
    DatePipe,
  ],
  templateUrl: './onboarding-list.html',
  styleUrl: './onboarding-list.scss',
})
export class OnboardingList extends BaseTableComponent<CustomerOnboarding> implements OnInit {
  selectOptions = {
    title: 'Limit Scope',
    options: [
      {
        title: 'Status',
        formTitle: 'status',
        options: CUSTOMER_ONBOARDING_STATUS_FILTER_OPTIONS,
      },
    ],
  };

  tableRequest: PagedRequest & { status?: string; searchTerm?: string } = new PagedRequest();
  emptyState!: EmptyStateModel;

  private readonly router = inject(Router);
  private readonly customerOnboardingService = inject(CustomerOnboardingService);

  ngOnInit(): void {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.customerOnboardingService.getCustomerOnboardingList(this.tableRequest);
    };
    this.loadData();
  }

  setEmptyStateData() {
    this.emptyState = new EmptyStateModel({
      title: 'It looks pretty empty here...',
      subtitle: 'There are no onboarding records yet. They’d appear here.',
    });
  }

  viewCustomer(record: CustomerOnboarding) {
    this.router.navigate(['/app/customers/customer-details'], {
      queryParams: { id: record.customerId },
    });
  }

  getFilters(param: any) {
    this.tableRequest.status = param?.status;
    this.page = 0;
    this.loadData();
  }

  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm;
    this.page = 0;
    this.loadData();
  }

  handleFileSelect(param: any) {}
}

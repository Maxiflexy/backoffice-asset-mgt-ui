import { Component, inject, OnInit, signal } from '@angular/core';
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
import { PagedRequest } from '../../../../../core/api/paged-request';
import { CustomerInvestment } from '../../../../../core/models/class/customer-investment.model';
import { PortfolioDetails } from './components/portfolio-details/portfolio-details';

@Component({
  selector: 'app-portfolio',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
    PaginationComponent,
  ],
  templateUrl: './portfolio.html',
  styleUrl: './portfolio.scss',
})
export class Portfolio extends BaseTableComponent<CustomerInvestment> implements OnInit {
  selectOptions = {
    title: 'Limit Scope',
    options: [
      {
        title: 'Status',
        formTitle: 'status',
        options: ['ACTIVE', 'MATURED', 'CLOSED'],
      },
    ],
  };

  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly customerService = inject(CustomerService);

  tableRequest: PagedRequest & { accountStatus?: string; searchTerm?: string } = new PagedRequest();
  emptyState: EmptyStateModel = new EmptyStateModel({
    title: 'It looks pretty empty here...',
    subtitle: "This customer has no investments yet. They'd appear here.",
  });
  customerId!: string;

  /** Sum of every active investment's balance - not just the current page. */
  combinedBalance = signal<number | null>(null);

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.customerId = params['id'];
      if (!this.customerId) {
        return;
      }
      this.loadDataCallBack = (page: any, pageSize: any) => {
        this.tableRequest.pageNumber = page;
        this.tableRequest.pageSize = pageSize;
        return this.customerService.getCustomerInvestmentById(this.customerId, this.tableRequest);
      };
      this.loadData();
      this.loadCombinedBalance();
    });
  }

  private loadCombinedBalance() {
    this.customerService
      .getCustomerInvestmentById(this.customerId, {
        pageNumber: 0,
        pageSize: 100,
        accountStatus: 'ACTIVE',
      })
      .subscribe({
        next: (response: any) => {
          const content: CustomerInvestment[] = response?.data?.content ?? [];
          this.combinedBalance.set(
            content.reduce((sum, item) => sum + (Number(item.accountBalance) || 0), 0),
          );
        },
        error: () => this.combinedBalance.set(0),
      });
  }

  viewDetails(investment: CustomerInvestment) {
    this.dialog.open(PortfolioDetails, {
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      data: { investment },
    });
  }

  getTableDataByFilters(param: any) {
    this.tableRequest.accountStatus = param?.status || undefined;
    this.page = 0;
    this.loadData();
  }

  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm;
    this.page = 0;
    this.loadData();
  }
}

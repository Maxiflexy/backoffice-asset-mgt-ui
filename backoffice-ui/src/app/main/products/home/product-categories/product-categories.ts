import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { BaseTableComponent } from '../../../../shared/ui-elements/base-table/base-table-component';
import { CustomTableComponent } from '../../../../shared/components/custom-table/custom-table';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { PaginationComponent } from '../../../../shared/ui-elements/pagination/pagination.component';
import { PagedRequest } from '../../../../core/api/paged-request';
import { ProductCategoryService } from '../../../../shared/services/product-category.service';
import {
  CATEGORY_CLASS_LABELS,
  ProductCategory,
  PRODUCT_CATEGORY_STATUS_FILTER_OPTIONS,
} from '../../../../core/models/class/product-category.model';
import { FilterHeaderComponent } from '../../../../shared/components/filter-header/filter-header';

@Component({
  selector: 'app-product-categories',
  imports: [
    CommonModule,
    MatIconModule,
    MatMenuModule,
    NgxSkeletonLoaderModule,
    CustomTableComponent,
    CustomEmptyStateComponent,
    PaginationComponent,
    FilterHeaderComponent,
  ],
  templateUrl: './product-categories.html',
  styleUrl: './product-categories.scss',
})
export class ProductCategories extends BaseTableComponent<ProductCategory> implements OnInit {
  emptyState!: EmptyStateModel;
  tableRequest: PagedRequest = new PagedRequest();

  selectOptions = {
    options: PRODUCT_CATEGORY_STATUS_FILTER_OPTIONS,
  };

  readonly categoryClassLabels = CATEGORY_CLASS_LABELS;

  private readonly router = inject(Router);
  private readonly categoryService = inject(ProductCategoryService);

  ngOnInit(): void {
    this.getAllData();
  }

  getAllData() {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.categoryService.getCategories(this.tableRequest);
    };

    this.loadData();
  }

  setEmptyStateData() {
    this.emptyState = {
      title: 'It looks pretty empty here… ',
      subtitle: 'There are no product categories yet. They’d appear here.',
    };
  }

  handleFilterByName(param: any) {}

  handleFilterSelected(param: any) {}

  viewCategory(category: ProductCategory) {
    this.router.navigate(['/app/products/category-details/view'], {
      queryParams: { id: category.id },
    });
  }

  editCategory(category: ProductCategory) {
    this.router.navigate(['/app/products/category-details/create'], {
      queryParams: { id: category.id },
    });
  }
}

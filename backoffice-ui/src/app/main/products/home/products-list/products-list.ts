import { map } from 'rxjs';
import { Component, effect, inject, OnInit } from '@angular/core';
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
import { ProductService } from '../../../../shared/services/product.service';
import { ProductCategoryService } from '../../../../shared/services/product-category.service';
import {
  Product,
  PRODUCT_STATUS_FILTER_OPTIONS,
  ProductStatusAction,
} from '../../../../core/models/class/product.model';
import { FilterHeaderComponent } from '../../../../shared/components/filter-header/filter-header';
import { RemoveUnderscorePipe } from '../../../../shared/pipes/remove-underscore.pipe';
import { MatDialog } from '@angular/material/dialog';
import { ProductStore } from '../../../../store/product/product.store';
import { DataService } from '../../../../shared/services/data.service';
import { ConfirmationModal } from '../../../../shared/components/confirmation-modal/confirmation-modal';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';

@Component({
  selector: 'app-products-list',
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
  templateUrl: './products-list.html',
  styleUrl: './products-list.scss',
})
export class ProductsList extends BaseTableComponent<Product> implements OnInit {
  emptyState!: EmptyStateModel;

  tableRequest: PagedRequest & { productCategoryId?: string; categoryClass?: string } =
    new PagedRequest();

  /** The list endpoint has no name search, so a term is matched client-side. */
  private searchTerm = '';

  selectOptions = {
    options: PRODUCT_STATUS_FILTER_OPTIONS,
  };

  /** productCategoryId -> category name, resolved once so the list can show a readable column. */
  categoryNames = new Map<string, string>();

  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(ProductCategoryService);
  private readonly productStore = inject(ProductStore);
  private readonly dialog = inject(MatDialog);
  private readonly dataService = inject(DataService);

  constructor() {
    super();

    effect(() => {
      if (this.productStore.toggleSuccess()) {
        this.dialog.closeAll();
        this.openSuccessDialog(
          'Request sent',
          `You have successfully sent a request to toggle the status of this product.`,
        );
        this.dataService.sendData({ loading: false });
        this.productStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.loadCategoryNames();
    this.getAllData();
  }

  private loadCategoryNames() {
    // paginated: false (or omitted) returns every category as a plain array -
    // needed here so the name lookup map is complete, not just the first page.
    this.categoryService.getCategories({ paginated: false }).subscribe((res: any) => {
      const categories = Array.isArray(res?.data) ? res.data : res?.data?.content || [];
      for (const category of categories) {
        this.categoryNames.set(category.id, category.displayName);
      }
    });
  }

  getAllData() {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: number, pageSize: number) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      if (!this.searchTerm) {
        return this.productService.getProducts(this.tableRequest);
      }
      return this.productService
        .getProducts({ categoryClass: this.tableRequest.categoryClass, paginated: false })
        .pipe(map((response: any) => this.toSearchPage(response, page, pageSize)));
    };

    this.loadData();
  }

  setEmptyStateData() {
    this.emptyState = this.searchTerm
      ? {
          title: 'No matching products',
          subtitle: 'No products match your search. Try a different name or code.',
        }
      : {
          title: 'It looks pretty empty here… ',
          subtitle: 'There are no products yet. They’d appear here.',
        };
  }

  handleFilterByName(param: any) {
    this.searchTerm = (param || '').trim().toLowerCase();
    this.setEmptyStateData();
    this.page = 0;
    this.loadData();
  }

  private toSearchPage(response: any, page: number, pageSize: number) {
    const all: Product[] = Array.isArray(response?.data)
      ? response.data
      : response?.data?.content || [];
    const term = this.searchTerm;
    const matches = all.filter((product) =>
      [product.name, product.code, this.categoryNames.get(product.productCategoryId)].some(
        (value) => !!value && String(value).toLowerCase().includes(term),
      ),
    );
    return {
      ...response,
      success: response?.success ?? true,
      data: {
        content: matches.slice(page * pageSize, page * pageSize + pageSize),
        totalElements: matches.length,
        totalPages: Math.ceil(matches.length / pageSize),
        number: page,
      },
    };
  }

  /** "30" + the product's holding-period frequency id -> "30 Days". */
  holdingPeriodLabel(product: Product): string {
    if (!product.minimumHoldingPeriod) {
      return '—';
    }
    const unit = this.productService
      .templates()
      ?.periodFrequencyOptions?.find(
        (o) => o.cbaEnumId == product.cbaMinimumHoldingPeriodId,
      )?.displayName;
    return unit ? `${product.minimumHoldingPeriod} ${unit}` : `${product.minimumHoldingPeriod}`;
  }

  getTransactionFilters(param: any) {
    this.tableRequest.categoryClass = param;
    this.page = 0;
    this.loadData();
  }

  toggleProductStatus(product: Product): void {
    const action: ProductStatusAction = product.enabled ? 'disable' : 'enable';
    this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      width: '342px',
      data: {
        title: `${product.enabled ? 'Disable' : 'Enable'} Product?`,
        description: `You’re about to ${action} this product.`,
        cancelBtnText: 'No, cancel',
        confirmBtnText: `Yes, ${action} product`,
        callback: () => {
          this.productStore.toggleProductStatus({ id: product.id, action });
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
      width: '342px',
    });
  }

  viewProduct(product: Product) {
    this.router.navigate(['/app/products/product-details/view'], {
      queryParams: { id: product.id },
    });
  }

  editProduct(product: Product) {
    this.router.navigate(['/app/products/product-details/create'], {
      queryParams: { id: product.id },
    });
  }

  manageNavPricing(product: Product) {
    this.router.navigate(['/app/products/product-details/nav'], {
      queryParams: { id: product.id, name: product.name },
    });
  }

  useAsTemplate(product: Product) {
    this.router.navigate(['/app/products/product-details/create'], {
      queryParams: { templateId: product.id },
    });
  }
}

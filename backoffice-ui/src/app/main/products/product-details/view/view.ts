import { codeLabel } from '../../../../shared/pipes/code-label.pipe';
import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AvatarModule } from 'ngx-avatars';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { ProductStore } from '../../../../store/product/product.store';
import { ProductCategoryStore } from '../../../../store/product-category/product-category.store';
import { ChartOfAccountService } from '../../../../shared/services/chart-of-account.service';
import {
  ELIGIBLE_INVESTOR_TYPES,
  FEE_CALCULATION_TYPES,
  Product,
  ProductStatusAction,
} from '../../../../core/models/class/product.model';
import {
  currencySymbolFor,
  ProductCategory,
} from '../../../../core/models/class/product-category.model';
import {
  ProductTemplate,
  ProductTemplateEnumOption,
} from '../../../../core/models/class/product-template.model';
import {
  ACCOUNTING_FIELD_GROUPS,
  LedgerAccount,
} from '../../../../core/models/class/chart-of-account.model';
import { MatIcon } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { ProductService } from '../../../../shared/services/product.service';
import { DataService } from '../../../../shared/services/data.service';
import { ConfirmationModal } from '../../../../shared/components/confirmation-modal/confirmation-modal';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';

@Component({
  selector: 'app-view',
  imports: [
    CustomBackButtonComponent,
    CustomButtonComponent,
    AvatarModule,
    NgxSkeletonLoaderModule,
    DecimalPipe,
    MatIcon,
  ],
  templateUrl: './view.html',
  styleUrl: './view.scss',
})
export class View implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly chartOfAccountService = inject(ChartOfAccountService);
  private readonly dialog = inject(MatDialog);
  private readonly dataService = inject(DataService);

  productStore = inject(ProductStore);
  productService = inject(ProductService);
  categoryStore = inject(ProductCategoryStore);
  product!: Product;
  category?: ProductCategory;
  ledgerAccounts: LedgerAccount[] = [];

  readonly accountingFieldGroups = ACCOUNTING_FIELD_GROUPS;
  readonly accountingGroupNames = Array.from(new Set(ACCOUNTING_FIELD_GROUPS.map((f) => f.group)));
  template = signal<ProductTemplate | null>(null);

  constructor() {
    effect(() => {
      if (this.productStore.success()) {
        this.product = this.productStore.response()?.data;
        if (this.product?.productCategoryId) {
          this.categoryStore.getCategoryById(this.product.productCategoryId);
        }
        this.productStore.resetSuccessState();
      }
    });

    effect(() => {
      if (this.productStore.toggleSuccess()) {
        this.dialog.closeAll();
        const productId = this.product?.id;
        this.productStore.reset();

        this.openSuccessDialog(
          'Request sent',
          'You have successfully sent a request to toggle the status of this product.',
        );
        this.dataService.sendData({ loading: false });
      }
    });

    effect(() => {
      if (this.categoryStore.success()) {
        this.category = this.categoryStore.response()?.data;
        this.categoryStore.resetSuccessState();
      }
    });

    effect(() => {
      if (this.productService.templates()) {
        this.template.set(this.productService.templates());
      }
    });
  }

  ngOnInit(): void {
    // Hard refresh: the parent's template load may not have finished/succeeded.
    this.productService.ensureTemplate().subscribe({ error: () => {} });
    this.chartOfAccountService.getLedgerAccounts({ paginated: false }).subscribe((res: any) => {
      this.ledgerAccounts = Array.isArray(res?.data) ? res.data : res?.data?.content || [];
    });

    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.productStore.getProductById(id);
      } else {
        this.goBack();
      }
    });
  }

  goBack() {
    this.router.navigate(['/app/products/home/products-list']);
  }

  editProduct() {
    this.router.navigate(['/app/products/product-details/create'], {
      queryParams: { id: this.product.id },
    });
  }

  useAsTemplate() {
    this.router.navigate(['/app/products/product-details/create'], {
      queryParams: { templateId: this.product.id },
    });
  }

  toggleProductStatus(): void {
    const action: ProductStatusAction = this.product.enabled ? 'disable' : 'enable';
    this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      width: '342px',
      data: {
        title: `${this.product.enabled ? 'Disable' : 'Enable'} Product?`,
        description: `You’re about to ${action} this product.`,
        cancelBtnText: 'No, cancel',
        confirmBtnText: `Yes, ${action} product`,
        callback: () => {
          this.productStore.toggleProductStatus({ id: this.product.id, action });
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

  viewNavHistory() {
    this.router.navigate(['/app/products/product-details/nav'], {
      queryParams: { id: this.product.id, name: this.product.name },
    });
  }

  /** Resolves a /products/template lookup id (cbaEnumId) to its display name. */
  resolveOption(id: string, list?: ProductTemplateEnumOption[]): string {
    if (id === null || id === undefined || id === '') {
      return '—';
    }
    // Ids arrive as strings from the product but may be numbers in the template.
    return list?.find((o) => String(o.cbaEnumId) === String(id))?.displayName || '—';
  }

  /** Period unit ("Days", "Months"...) for a frequency id - blank when unknown. */
  unitLabel(id: string): string {
    const label = this.resolveOption(id, this.template()?.periodFrequencyOptions);
    return label === '—' ? '' : label;
  }

  /** Class from the category fetch, falling back to the one on the product itself. */
  categoryClass(): string {
    return this.category?.categoryClass || this.product?.categoryClass || '';
  }

  categoryLabel(): string {
    return this.category?.displayName || codeLabel(this.product?.categoryName) || '—';
  }

  /** The selected product category's real currency symbol - not hardcoded "$". */
  currencySymbol(): string {
    return currencySymbolFor(this.category?.currency);
  }

  /** Resolves one accounting field's id to its ledger account name for display. */
  accountNameFor(fieldKey: string): string {
    const id = (this.product as any)?.[fieldKey];
    if (id === null || id === undefined || id === '') {
      return '—';
    }
    const match =
      this.ledgerAccounts.find((a) => String(a.cbaLedgerAccountId) === String(id)) ||
      this.template()?.ledgerAccountOptions?.find(
        (a) => String(a.cbaLedgerAccountId) === String(id),
      );
    if (!match) {
      return '—';
    }
    return match.cbaLedgerAccountCode
      ? `${match.cbaLedgerAccountName} (${match.cbaLedgerAccountCode})`
      : match.cbaLedgerAccountName;
  }

  resolveInvestorTypes(codes: string[]): string {
    return codes
      .map((code) => ELIGIBLE_INVESTOR_TYPES.find((o) => o.value === code)?.label || code)
      .join(', ');
  }

  resolveFeeCalculationType(code: string): string {
    return FEE_CALCULATION_TYPES.find((o) => o.value === code)?.label || code;
  }
}

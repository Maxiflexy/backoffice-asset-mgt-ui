import { Component, effect, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { DecimalPipe } from '@angular/common';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { CustomTableComponent } from '../../../../shared/components/custom-table/custom-table';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { PaginationComponent } from '../../../../shared/ui-elements/pagination/pagination.component';
import { NavStore } from '../../../../store/nav/nav.store';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import { ProductService } from '../../../../shared/services/product.service';
import { StringHelper } from '../../../../core/helpers/strings-helper';
import moment from 'moment';
import { MoneyHelper } from '../../../../core/helpers/money.helper';

interface NavEntry {
  effectiveDate: string;
  unitPrice: number;
  navPriceSource?: string;
}

/** Allowed: today or a future date. Empty values are left to Validators.required. */
function todayOrFutureValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }
    const date = moment(control.value, ['YYYY-MM-DD', 'MM/DD/YYYY'], true);
    if (!date.isValid()) {
      return { invalidDate: true };
    }
    return date.isBefore(moment(), 'day') ? { pastDate: true } : null;
  };
}

@Component({
  selector: 'app-nav',
  imports: [
    CustomBackButtonComponent,
    CustomButtonComponent,
    CustomInputComponent,
    CustomTableComponent,
    CustomEmptyStateComponent,
    PaginationComponent,
    NgxSkeletonLoaderModule,
    ReactiveFormsModule,
    DecimalPipe,
  ],
  templateUrl: './nav.html',
  styleUrl: './nav.scss',
})
export class Nav extends BaseFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly productService = inject(ProductService);

  readonly navStore = inject(NavStore);

  productId = signal<string>('');
  productName = signal<string>('');
  navHistory = signal<NavEntry[]>([]);
  showUploadForm = signal(false);

  readonly today = moment().startOf('day').toDate();
  readonly skeletonTheme = { height: '18px', 'border-radius': '4px', margin: '0' };

  readonly pageSize = 10;
  pageNumber = signal(0);
  totalElements = signal(0);
  totalPages = signal(0);
  start = signal(0);
  end = signal(0);

  emptyState: EmptyStateModel = {
    title: 'No NAV prices yet',
    subtitle: 'Publish the first NAV price for this product to see it here.',
  };

  constructor() {
    super();
    this.initForm();

    effect(() => {
      if (!this.navStore.success()) {
        return;
      }
      const data = this.navStore.response();
      const content: NavEntry[] = Array.isArray(data) ? data : data?.content || [];
      const total = Number(data?.totalElements ?? content.length) || 0;

      this.navHistory.set(content);
      this.totalElements.set(total);
      this.totalPages.set(
        Number(data?.totalPages ?? (total > 0 ? Math.ceil(total / this.pageSize) : 0)) || 0,
      );
      this.start.set(content.length ? this.pageNumber() * this.pageSize + 1 : 0);
      this.end.set(content.length ? this.pageNumber() * this.pageSize + content.length : 0);

      this.navStore.reset();
    });

    effect(() => {
      if (!this.navStore.uploadSuccess()) {
        return;
      }
      this.showUploadForm.set(false);
      this.form.reset();
      this.loadHistory();
      this.openSuccessDialog();
      this.navStore.resetUploadSuccess();
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      if (!id) {
        this.goBack();
        return;
      }
      this.productId.set(id);

      const name = params['name'];
      if (name) {
        this.productName.set(name);
      } else if (!this.productName()) {
        // Direct navigation / refresh without the list's query params.
        this.loadProductName(id);
      }

      this.loadHistory();
    });
  }

  private loadProductName(id: string) {
    this.productService.getProductById(id).subscribe({
      next: (response: any) => this.productName.set(response?.data?.name || ''),
      error: () => {},
    });
  }

  private loadHistory() {
    this.navStore.getNavHistory({
      productId: this.productId(),
      request: { pageNumber: this.pageNumber(), pageSize: this.pageSize },
    });
  }

  retry() {
    this.loadHistory();
  }

  toggleUploadForm() {
    this.showUploadForm.update((visible) => !visible);
    if (!this.showUploadForm()) {
      this.form.reset();
    }
  }

  submit() {
    if (this.form.invalid || this.navStore.uploading()) {
      return;
    }
    const raw = this.form.getRawValue();
    this.navStore.uploadNav({
      productId: this.productId(),
      payload: {
        effectiveDate: moment(raw.effectiveDate).format('YYYY-MM-DD'),
        unitPrice: MoneyHelper.normalizeInputValue(raw.unitPrice),
      },
    });
  }

  pageChanged(page: number) {
    this.pageNumber.set(page);
    this.loadHistory();
  }

  formatDate(value: string): string {
    return value ? moment(value).format('DD MMM YYYY') : '—';
  }

  sourceLabel(value?: string): string {
    return value ? StringHelper.toTitleCase(value.replace(/_/gi, ' ')) : '—';
  }

  goBack() {
    const id = this.productId();
    if (id) {
      this.router.navigate(['/app/products/product-details/view'], { queryParams: { id } });
      return;
    }
    this.router.navigate(['/app/products/home/products-list']);
  }

  private initForm() {
    this.form = this.fb.group({
      effectiveDate: ['', [Validators.required, todayOrFutureValidator()]],
      unitPrice: ['', [Validators.required, Validators.min(0)]],
    });
  }

  private openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title: 'NAV price published',
        description: 'The NAV price has been successfully published for this product.',
        icon: SNACKBAR_ICON.MESSAGE,
        btnText: 'Okay, got it',
        callback: () => this.dialog.closeAll(),
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });
  }
}

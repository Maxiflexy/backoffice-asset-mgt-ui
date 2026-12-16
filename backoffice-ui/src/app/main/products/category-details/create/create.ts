import { codeLabel } from '../../../../shared/pipes/code-label.pipe';
import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { ProductCategoryStore } from '../../../../store/product-category/product-category.store';
import { ProductService } from '../../../../shared/services/product.service';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import {
  CATEGORY_CLASS_LABELS,
  CATEGORY_NAME_LABELS,
  CATEGORY_NAMES_BY_CLASS,
  ProductCategory,
  RETURN_MODEL_OPTIONS,
} from '../../../../core/models/class/product-category.model';
import {
  ProductCategoryNameOption,
  ProductTemplate,
} from '../../../../core/models/class/product-template.model';
import { ProductStore } from '../../../../store/product/product.store';

@Component({
  selector: 'app-create',
  imports: [MatIconModule, CustomBackButtonComponent, CustomButtonComponent, CustomInputComponent],
  templateUrl: './create.html',
  styleUrl: './create.scss',
})
export class Create extends BaseFormComponent implements OnInit {
  template = signal<ProductTemplate | null>(null);

  setupOpen = signal(false);

  editingCategoryId?: string;
  categoryName = signal<string | null>(null);
  selectedClass = signal<string>('');
  accountingRules = signal<any[]>([]);

  readonly breadcrumb = computed(() =>
    this.editingCategoryId
      ? ['Product Categories', this.categoryName() || '', 'Edit Category']
      : ['Product Categories', 'Create Category'],
  );

  selectedClassOptions = signal<(ProductCategoryNameOption & { label: string })[]>([]);

  private loadedCategory?: ProductCategory;

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly iconRegistry = inject(MatIconRegistry);

  readonly categoryStore = inject(ProductCategoryStore);
  private readonly productService = inject(ProductService);
  readonly productStore = inject(ProductStore);

  constructor() {
    super();
    this.registerIcons();
    this.initForm();

    effect(() => {
      if (this.categoryStore.createSuccess()) {
        this.openSuccessDialog('create');
        this.categoryStore.reset();
      }
    });

    effect(() => {
      if (this.categoryStore.updateSuccess()) {
        this.openSuccessDialog('update');
        this.categoryStore.reset();
      }
    });

    effect(() => {
      if (this.categoryStore.success()) {
        const data: ProductCategory | undefined = this.categoryStore.response()?.data;
        if (data) {
          this.loadedCategory = data;
          this.form.patchValue(data);
          this.selectedClass.set(data.categoryClass);

          if (this.editingCategoryId) {
            this.categoryName.set(data.displayName || null);
            this.getControl('cbaAccountingRuleId').disable();
            this.getControl('currency').disable();
          }
        }
        this.categoryStore.reset();
      }
    });

    effect(() => {
      if (this.productService.templates()) {
        this.template.set(this.productService.templates());
        this.selectedClassOptions.set(
          (this.template()!.categoryNameOptions ?? [])
            .filter((item) => this.selectedClass() === item.categoryClass)
            .map((item) => ({ ...item, label: codeLabel(item.categoryName) })),
        );
      }
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      const categoryClass = params['class'];

      if (id) {
        this.editingCategoryId = id;
        this.categoryStore.getCategoryById(id);
      } else if (categoryClass) {
        this.getControl('categoryClass').setValue(categoryClass);
        this.selectedClass.set(categoryClass);
      } else {
        // The class must be chosen via the "Select a Class" step first.
        this.router.navigate(['/app/products/home/product-categories']);
      }
    });

    this.template.set(this.productService.templates());
    // After a hard refresh the template may not have loaded (or the first
    // attempt failed) - fetch it so the Category Name options aren't empty.
    this.productService.ensureTemplate().subscribe({ error: () => {} });
  }

  classLabel(code: string): string {
    return codeLabel(code);
  }

  toggleSetup() {
    this.setupOpen.set(!this.setupOpen());
  }

  proceed(): void {
    const category = new ProductCategory({
      ...this.form.getRawValue(),
      id: this.editingCategoryId,
      // Preserve the current enabled state on a plain edit - this form has no
      // control for it, so without this an edit would silently disable the category.
      enabled: this.loadedCategory?.enabled ?? true,
    });

    if (this.editingCategoryId) {
      this.categoryStore.updateCategory(category);
    } else {
      this.categoryStore.createCategory(category);
    }
  }

  private initForm(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      categoryClass: [{ value: '', disabled: true }, Validators.required],
      cbaAccountingRuleId: ['', Validators.required],
      currency: ['', Validators.required],
    });
  }

  private openSuccessDialog(mode: 'create' | 'update') {
    const dialogRef = this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent',
        description: `You have successfully sent a request to ${mode} this product category.`,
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

    dialogRef.afterClosed().subscribe(() => {
      this.router.navigate(['/app/products/home/product-categories']);
    });
  }

  private registerIcons() {
    this.iconRegistry.addSvgIcon(
      'lock',
      this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/lock.svg'),
    );
  }
}

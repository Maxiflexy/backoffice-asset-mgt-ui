import { Component, computed, effect, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { ProductStore } from '../../../../store/product/product.store';
import { ProductCategoryStore } from '../../../../store/product-category/product-category.store';
import { ProductCategoryService } from '../../../../shared/services/product-category.service';
import { ChartOfAccountService } from '../../../../shared/services/chart-of-account.service';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import {
  FEE_BILL_FREQUENCY,
  FEE_CALCULATION_TYPES,
  InterestRateSlab,
  NAV_PRICING_SCHEDULE,
  Product,
  RiskLevels,
} from '../../../../core/models/class/product.model';
import {
  currencySymbolFor,
  ProductCategory,
} from '../../../../core/models/class/product-category.model';
import {
  ACCOUNTING_FIELD_GROUPS,
  LedgerAccount,
  ledgerAccountsForGroup,
  UNIT_BASED_ACCOUNTING_FIELD_GROUPS,
} from '../../../../core/models/class/chart-of-account.model';
import { ProductTemplate } from '../../../../core/models/class/product-template.model';
import { ProductService } from '../../../../shared/services/product.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import moment from 'moment';
import { Subject, takeUntil } from 'rxjs';

type SectionKey = 'holding' | 'fees' | 'deposit' | 'chart' | 'unit' | 'interest' | 'accounting';

@Component({
  selector: 'app-create',
  imports: [
    MatIconModule,
    CustomBackButtonComponent,
    CustomButtonComponent,
    CustomInputComponent,
    MatTooltipModule,
  ],
  templateUrl: './create.html',
  styleUrl: './create.scss',
})
export class Create extends BaseFormComponent implements OnInit, OnDestroy {
  readonly feeCalculationTypeOptions = FEE_CALCULATION_TYPES;
  readonly feeBillFrequencyOptions = FEE_BILL_FREQUENCY;
  readonly navPricingSchedule = NAV_PRICING_SCHEDULE;
  readonly groupingModeOptions = [
    { value: 'PERIOD', label: 'Group by Period Range' },
    { value: 'AMOUNT', label: 'Group by Amount Range' },
  ];
  readonly accountingFieldGroups = computed(() =>
    this.isUnitBased() ? UNIT_BASED_ACCOUNTING_FIELD_GROUPS : ACCOUNTING_FIELD_GROUPS,
  );
  readonly accountingGroupNames = computed(() =>
    Array.from(new Set(this.accountingFieldGroups().map((f) => f.group))),
  );

  categoryOptions = signal<ProductCategory[]>([]);
  ledgerAccounts = signal<LedgerAccount[]>([]);
  selectedCategoryClass = signal<string | null>(null);
  cbaProductFamily = signal<string>('');
  currencySymbol = signal('$');

  // Every other section depends on the category's returnModel (fetched via
  // /products/template) - nothing else is selectable until one is chosen.
  hasCategory = signal(false);

  chartForm!: FormGroup;
  slabsArray!: FormArray<FormGroup>;

  // Fields removed from this form (not required by the backend) but preserved
  // silently on edit so re-saving an existing product doesn't wipe them out.
  private loadedProduct?: Product;

  openSections = signal<Record<SectionKey, boolean>>({
    holding: false,
    fees: false,
    deposit: false,
    chart: false,
    unit: false,
    interest: false,
    accounting: false,
  });

  editingProductId?: string;
  isTemplateMode = signal(false);
  productName = signal<string | null>(null);

  readonly breadcrumb = computed(() =>
    this.editingProductId
      ? ['Products', this.productName() || '', 'Edit Product']
      : ['Products', 'Create New Product'],
  );

  readonly isFixedTenor = computed(() => this.selectedCategoryClass() === 'FIXED_TENOR');
  readonly isUnitBased = computed(() => this.selectedCategoryClass() === 'UNIT_BASED');

  template = signal<ProductTemplate | null>(null);

  RiskLevels = RiskLevels;
  startDate: string = '';
  cbaChartId = signal<string>('');

  private readonly destroy$ = new Subject<void>();
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly iconRegistry = inject(MatIconRegistry);
  private readonly categoryService = inject(ProductCategoryService);
  private readonly chartOfAccountService = inject(ChartOfAccountService);
  private readonly productService = inject(ProductService);

  readonly productStore = inject(ProductStore);
  readonly categoryStore = inject(ProductCategoryStore);

  constructor() {
    super();
    this.registerIcons();
    this.initForm();

    effect(() => {
      if (this.productStore.createSuccess()) {
        this.openSuccessDialog('create');
        this.productStore.reset();
      }
    });

    effect(() => {
      if (this.productStore.updateSuccess()) {
        this.openSuccessDialog('update');
        this.productStore.reset();
      }
    });

    // Loading an existing product (edit) or a template product (use-as-template).
    effect(() => {
      if (this.productStore.success()) {
        const data: Product | undefined = this.productStore.response()?.data;
        if (data) {
          this.form.patchValue(data);
          this.loadedProduct = data;
          if (data.cbaProductFamily) {
            this.cbaProductFamily.set(data.cbaProductFamily);
          }
          this.cbaChartId.set(
            this.editingProductId ? data.interestRateChart?.cbaChartId || '' : '',
          );
          const chart = data.interestRateChart;
          this.chartForm.patchValue({
            chartName: chart?.chartName || '',
            description: chart?.description || '',
            startDate: chart?.startDate || '',
            groupingMode: chart?.primaryGroupingByAmount ? 'AMOUNT' : 'PERIOD',
          });
          this.slabsArray.clear();
          (chart?.slabs || []).forEach((slab, index) => {
            this.slabsArray.push(this.createSlabGroup(!!chart?.primaryGroupingByAmount, slab));
            if (!chart?.primaryGroupingByAmount) {
              this.setupSlabListeners(index);
            }
          });
          if (!chart?.primaryGroupingByAmount) {
            this.syncSlabDates(0);
          }
          if (this.editingProductId) {
            this.productName.set(data.name || null);
            // Category, interest calculation type, and days-in-year are only
            // settable at creation time - confirmed via the real update payload.
            this.getControl('cbaInterestCalculationTypeId').disable();
            this.getControl('cbaInterestCalculationDaysInYearId').disable();
          }

          if (data.productCategoryId) {
            this.onCategorySelected(data.productCategoryId);
          }
        }
        this.productStore.resetSuccessState();
      }
    });

    // Once the selected category resolves, use its returnModel/class to fetch
    // the /products/template lookups and gate the deposit/unit field groups.
    effect(() => {
      if (this.categoryStore.success()) {
        const category: ProductCategory | undefined = this.categoryStore.response()?.data;
        if (category) {
          this.selectedCategoryClass.set(category.categoryClass);
          this.currencySymbol.set(currencySymbolFor(category.currency));
        }
        this.categoryStore.resetSuccessState();
      }
    });

    // Swap required validators on accounting fields based on product type so
    // the form doesn't block submission with fields that are never shown.
    effect(() => {
      const unitBased = this.isUnitBased();
      const savingsFields = [
        'cbaSavingsControlAccountId',
        'cbaTransfersInSuspenseAccountId',
        'cbaInterestOnSavingsAccountId',
        'cbaInterestPayableAccountId',
        'cbaSavingsReferenceAccountId',
        'cbaIncomeFromPenaltyAccountId',
        'cbaFeesReceivableAccountId',
        'cbaPenaltiesReceivableAccountId',
      ];
      const unitAccountingFields = [
        'cbaUnitSubscriptionSuspenseAccountId',
        'cbaUnitSubscriptionCollectionAccountId',
        'cbaUnitHolderEquityAccountId',
      ];
      // Holding period and redemption cycle don't apply to unit-based products.
      const holdingFields = [
        'redemptionSettlementCycle',
        'minimumHoldingPeriod',
        'cbaMinimumHoldingPeriodId',
      ];
      // Unit-specific fields required only for unit-based products.
      const unitProductFields = [
        'totalIssuableUnits',
        'unitPrice',
        'minimumPurchaseUnit',
        'maximumPurchaseUnit',
      ];
      // Interest settings are required for all product types.
      const interestFields = [
        'cbaInterestCompoundingPeriodId',
        'cbaInterestPostingPeriodId',
        'cbaInterestCalculationTypeId',
        'cbaInterestCalculationDaysInYearId',
      ];

      savingsFields.forEach((key) => {
        const ctrl = this.getControl(key);
        unitBased ? ctrl.clearValidators() : ctrl.setValidators(Validators.required);
        ctrl.updateValueAndValidity({ emitEvent: false });
      });
      unitAccountingFields.forEach((key) => {
        const ctrl = this.getControl(key);
        unitBased ? ctrl.setValidators(Validators.required) : ctrl.clearValidators();
        ctrl.updateValueAndValidity({ emitEvent: false });
      });
      holdingFields.forEach((key) => {
        const ctrl = this.getControl(key);
        unitBased ? ctrl.clearValidators() : ctrl.setValidators(Validators.required);
        ctrl.updateValueAndValidity({ emitEvent: false });
      });
      unitProductFields.forEach((key) => {
        const ctrl = this.getControl(key);
        unitBased ? ctrl.setValidators(Validators.required) : ctrl.clearValidators();
        ctrl.updateValueAndValidity({ emitEvent: false });
      });
      interestFields.forEach((key) => {
        const ctrl = this.getControl(key);
        ctrl.setValidators(Validators.required);
        ctrl.updateValueAndValidity({ emitEvent: false });
      });
    });

    effect(() => {
      if (this.productService.templates()) {
        this.template.set(this.productService.templates());
      }
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadLedgerAccounts();

    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      const templateId = params['templateId'];

      if (id) {
        this.editingProductId = id;
        this.getControl('category').disable();
        this.productStore.getProductById(id);
      } else if (templateId) {
        // "Use as a template" - prefill from an existing product but create a new one.
        this.isTemplateMode.set(true);
        this.productStore.getProductById(templateId);
      }
    });
  }

  private loadCategories() {
    this.categoryService.getCategories({ paginated: false }).subscribe((res: any) => {
      this.categoryOptions.set(Array.isArray(res?.data) ? res.data : res?.data?.content || []);
    });
  }

  private loadLedgerAccounts() {
    this.chartOfAccountService.getLedgerAccounts({ paginated: false }).subscribe((res: any) => {
      this.ledgerAccounts.set(Array.isArray(res?.data) ? res.data : res?.data?.content || []);
    });
  }

  onCategorySelected(categoryId: string) {
    // Triggers the category valueChanges subscription below, which fetches
    // the category and (from its returnModel) the /products/template lookups.
    this.getControl('category').setValue(categoryId);
  }

  toggleSection(section: SectionKey) {
    // Every other section's selects are populated from /products/template,
    // which only gets fetched once a category (and its returnModel) is
    // chosen - nothing else is usable before that.
    if (!this.hasCategory()) {
      return;
    }
    this.openSections.update((state) => ({ ...state, [section]: !state[section] }));
  }

  /**
   * Ledger accounts a given Accounting field is allowed to pick from - only
   * accounts whose real ledgerAccountType matches that field's own group
   * (Assets/Liabilities/Expenses/Income), not the full chart of accounts.
   */
  accountsForGroup(group: string): LedgerAccount[] {
    return ledgerAccountsForGroup(this.template()?.ledgerAccountOptions as any, group);
  }

  // Plain method, not computed() - it must re-evaluate on every user
  // selection, and computed() won't recompute from a FormControl value change.
  isAmountGrouped(): boolean {
    return this.chartForm.get('groupingMode')?.value === 'AMOUNT';
  }

  chartControl(field: string): FormControl {
    return this.chartForm.get(field) as FormControl;
  }

  addSlab() {
    const byAmount = this.isAmountGrouped();
    const slabGroup = this.createSlabGroup(byAmount);
    this.slabsArray.push(slabGroup);
    if (!byAmount) {
      const newIndex = this.slabsArray.length - 1;
      this.setupSlabListeners(newIndex);
      this.syncSlabDates(newIndex);
    }
  }

  removeSlab(index: number) {
    this.slabsArray.removeAt(index);
    this.syncSlabDates(index);
  }

  slabControl(index: number, field: keyof InterestRateSlab): FormControl {
    return this.slabsArray.at(index).get(field) as FormControl;
  }

  private isValidDate(dateStr?: string | null): boolean {
    return !!dateStr && moment(dateStr, 'YYYY-MM-DD', true).isValid();
  }

  private addDays(dateStr: string, days: number): string {
    if (!this.isValidDate(dateStr)) return '';
    return moment(dateStr, 'YYYY-MM-DD').add(days, 'days').format('YYYY-MM-DD');
  }

  private isBeforeDate(dateStr1: string, dateStr2: string): boolean {
    if (!this.isValidDate(dateStr1) || !this.isValidDate(dateStr2)) return false;
    return moment(dateStr1, 'YYYY-MM-DD').isBefore(moment(dateStr2, 'YYYY-MM-DD'), 'day');
  }

  /**
   * Determines the minimum allowed "from" date for a slab.
   *
   * For the first slab, the minimum date is the chart's start date.
   * For subsequent slabs, the minimum date is one day after the previous
   * slab's "to" date. If the previous "to" date is unavailable, we fall
   * back to the previous slab's "from" date and finally recurse backwards
   * until a valid minimum date can be found.
   */
  getSlabFromMinDate(index: number): string | undefined {
    if (index === 0) {
      return this.chartForm?.get('startDate')?.value || undefined;
    }

    const prevSlab = this.slabsArray?.at(index - 1);
    const prevTo = prevSlab?.get('toPeriod')?.value;

    // The next slab must start at least one day after the previous slab ends.
    if (prevTo && this.isValidDate(prevTo)) {
      return this.addDays(prevTo, 1);
    }

    const prevFrom = prevSlab?.get('fromPeriod')?.value;

    // If "toPeriod" is not available, use the previous slab's start date
    // as the fallback boundary.
    if (prevFrom && this.isValidDate(prevFrom)) {
      return this.addDays(prevFrom, 1);
    }

    // Walk backwards until a valid minimum date can be determined.
    return this.getSlabFromMinDate(index - 1);
  }

  /**
   * Determines the minimum allowed "to" date for the current slab.
   *
   * A slab cannot end before its own "from" date.
   */
  getSlabToMinDate(index: number): string | undefined {
    const currentSlab = this.slabsArray?.at(index);
    const currentFrom = currentSlab?.get('fromPeriod')?.value;
    if (currentFrom && this.isValidDate(currentFrom)) {
      return currentFrom;
    }

    // If the current "from" date is not available, fall back to the
    // minimum date calculated from the previous slabs.
    return this.getSlabFromMinDate(index);
  }

  /**
   * Subscribes to date changes for a slab and keeps dependent slab dates
   * synchronized.
   */
  private setupSlabListeners(index: number): void {
    const slab = this.slabsArray.at(index);
    if (!slab) return;

    // When the current slab's start date changes, revalidate/synchronize
    // the current slab and any dependent dates.
    slab.get('fromPeriod')?.valueChanges.subscribe(() => {
      const currIdx = this.slabsArray.controls.indexOf(slab);
      if (currIdx !== -1) {
        this.syncSlabDates(currIdx);
      }
    });

    // When the current slab's end date changes, the next slab's minimum
    // start date may need to be updated.
    slab.get('toPeriod')?.valueChanges.subscribe(() => {
      const currIdx = this.slabsArray.controls.indexOf(slab);
      if (currIdx !== -1) {
        this.syncSlabDates(currIdx + 1);
      }
    });
  }

  /**
   * Synchronizes slab dates starting from the specified index.
   *
   * Rules:
   * - The first slab cannot start before the chart's start date.
   * - Each subsequent slab cannot start before the day after the
   *   previous slab's end date.
   * - A slab's "to" date cannot be earlier than its "from" date.
   *
   * Events are suppressed when updating controls programmatically to avoid
   * triggering the listeners again and causing unnecessary cascading updates.
   */
  private syncSlabDates(startIndex: number = 0): void {
    // Date synchronization is only relevant for date-based slabs.
    if (this.isAmountGrouped() || !this.slabsArray || this.slabsArray.length === 0) {
      return;
    }

    const startDate = this.chartForm?.get('startDate')?.value;

    for (let i = startIndex; i < this.slabsArray.length; i++) {
      const currentSlab = this.slabsArray.at(i);
      const fromControl = currentSlab.get('fromPeriod');
      const toControl = currentSlab.get('toPeriod');

      if (i === 0) {
        // The first slab must not start before the chart's overall start date.

        if (startDate && this.isValidDate(startDate)) {
          if (!fromControl?.value || this.isBeforeDate(fromControl.value, startDate)) {
            fromControl?.setValue(startDate, { emitEvent: false });
          }
        }
      } else {
        const prevSlab = this.slabsArray.at(i - 1);
        const prevToPeriod = prevSlab?.get('toPeriod')?.value;

        // Every slab after the first must start at least one day after
        // the previous slab's end date.
        if (prevToPeriod && this.isValidDate(prevToPeriod)) {
          const minFromDate = this.addDays(prevToPeriod, 1);
          if (!fromControl?.value || this.isBeforeDate(fromControl.value, minFromDate)) {
            fromControl?.setValue(minFromDate, { emitEvent: false });
          }
        }
      }

      const currentFrom = fromControl?.value;

      // If the "to" date becomes earlier than the "from" date,
      // clear it rather than leaving an invalid date range.
      if (currentFrom && toControl?.value) {
        if (this.isBeforeDate(toControl.value, currentFrom)) {
          toControl.setValue('', { emitEvent: false });
        }
      }
    }
  }

  private createSlabGroup(byAmount: boolean, slab?: Partial<InterestRateSlab>): FormGroup {
    const common = {
      cbaSlabId: [slab?.cbaSlabId || ''],
      description: [slab?.description || '', Validators.required],
      annualInterestRate: [slab?.annualInterestRate ?? '', Validators.required],
    };

    return byAmount
      ? this.fb.group({
          ...common,
          amountRangeFrom: [slab?.amountRangeFrom ?? '', Validators.required],
          amountRangeTo: [slab?.amountRangeTo ?? '', Validators.required],
        })
      : this.fb.group({
          ...common,
          fromPeriod: [slab?.fromPeriod || '', Validators.required],
          toPeriod: [slab?.toPeriod || '', Validators.required],
        });
  }

  proceed(): void {
    const product = new Product({
      ...this.form.getRawValue(),
      id: this.editingProductId,
      productCategoryId: this.getControl('category').value,
      categoryClass: this.selectedCategoryClass() || undefined,
      isUnitBased: this.isUnitBased(),
      cbaProductFamily: this.cbaProductFamily() || this.loadedProduct?.cbaProductFamily || '',
      enabled: this.loadedProduct?.enabled ?? true,
      managementFeeAmount: this.getControl('managementFeeAmount').value || 0,
      performanceFeeAmount: this.getControl('performanceFeeAmount').value || 0,
      // Fields not in the UI - preserved as-is on edit.
      decimalPlaces: this.loadedProduct?.decimalPlaces ?? 0,
      depositAmount: this.loadedProduct?.depositAmount ?? 0,
      eligibleInvestorTypes: this.loadedProduct?.eligibleInvestorTypes ?? [],
      interestRateChart: this.isFixedTenor()
        ? {
            cbaChartId: this.cbaChartId(),
            chartName: this.chartForm.value.chartName,
            description: this.chartForm.value.description,
            startDate: this.chartForm.value.startDate,
            primaryGroupingByAmount: this.isAmountGrouped(),
            slabs: this.slabsArray.getRawValue(),
          }
        : undefined,
    });

    console.log(product);

    if (this.editingProductId) {
      this.productStore.updateProduct(product);
    } else {
      this.productStore.createProduct(product);
    }
  }

  private initForm(): void {
    this.slabsArray = this.fb.array<FormGroup>([]);

    this.chartForm = this.fb.group({
      chartName: [''],
      description: [''],
      startDate: [''],
      groupingMode: ['PERIOD'],
    });

    this.chartForm
      .get('startDate')
      ?.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((startDate) => {
        this.startDate = startDate;
        this.syncSlabDates(0);
      });

    // Slabs already collected under the old grouping mode don't carry the
    // right fields for the new one - clear them rather than reconcile.
    this.chartForm.get('groupingMode')?.valueChanges.subscribe(() => {
      this.slabsArray.clear();
    });

    this.form = this.fb.group({
      name: ['', Validators.required],
      category: ['', Validators.required],
      description: ['', Validators.required],
      investmentRiskLevel: ['', Validators.required],

      redemptionSettlementCycle: [''],
      minimumHoldingPeriod: [''],
      cbaMinimumHoldingPeriodId: [''],

      feeCalculationType: ['', Validators.required],
      feeBillingFrequency: ['', Validators.required],
      managementFeeAmount: ['', Validators.required],
      performanceFeeAmount: ['', Validators.min(0)],

      minimumDepositAmount: [''],
      maximumDepositAmount: [''],
      minimumDepositTerm: [''],
      cbaMinimumDepositTermFrequencyId: [''],
      maximumDepositTerm: [''],
      cbaMaximumDepositTermFrequencyId: [''],
      annualInterestRate: [''],

      unitPrice: [''],
      minimumPurchaseUnit: [''],
      maximumPurchaseUnit: [''],
      totalIssuableUnits: [''],
      navPricingSchedule: [''],

      cbaInterestCompoundingPeriodId: [''],
      cbaInterestPostingPeriodId: [''],
      cbaInterestCalculationTypeId: [''],
      cbaInterestCalculationDaysInYearId: [''],

      cbaSavingsControlAccountId: ['', Validators.required],
      cbaTransfersInSuspenseAccountId: ['', Validators.required],
      cbaInterestOnSavingsAccountId: ['', Validators.required],
      cbaInterestPayableAccountId: ['', Validators.required],
      cbaSavingsReferenceAccountId: ['', Validators.required],
      cbaIncomeFromFeeAccountId: ['', Validators.required],
      cbaIncomeFromPenaltyAccountId: ['', Validators.required],
      cbaFeesReceivableAccountId: ['', Validators.required],
      cbaPenaltiesReceivableAccountId: ['', Validators.required],

      cbaUnitSubscriptionSuspenseAccountId: [''],
      cbaUnitSubscriptionCollectionAccountId: [''],
      cbaUnitHolderEquityAccountId: [''],
    });

    // Re-fetch the category's returnModel/class whenever it changes, driving
    // the /products/template lookup fetch and the deposit/unit field gating.
    this.getControl('category').valueChanges.subscribe((categoryId: string) => {
      this.hasCategory.set(!!categoryId);
      if (categoryId) {
        this.categoryStore.getCategoryById(categoryId);
      } else {
        // Category cleared - every other section becomes stale/unusable again.
        this.openSections.set({
          holding: false,
          fees: false,
          deposit: false,
          chart: false,
          unit: false,
          interest: false,
          accounting: false,
        });
      }
    });
  }

  private openSuccessDialog(mode: 'create' | 'update') {
    const dialogRef = this.dialog.open(SuccessModal, {
      data: {
        title: 'Request sent',
        description: `You have successfully sent a request to ${mode} this product.`,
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
      this.router.navigate(['/app/products/home/products-list']);
    });
  }

  private registerIcons() {
    this.iconRegistry.addSvgIcon(
      'lock',
      this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/lock.svg'),
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

import {
  AfterViewInit,
  Component,
  effect,
  ElementRef,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  QueryList,
  signal,
  ViewChildren,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import moment from 'moment';
import { finalize, Subject, takeUntil } from 'rxjs';

import { DashboardStore } from '../../../store/dashboard/dashboard.store';
import {
  CustomerCountTrendPoint,
  DashboardDateRange,
  DashboardPeriod,
  DashboardSummary,
  DASHBOARD_PERIODS,
} from '../../../core/models/class/dashboard.model';
import {
  TransactionRequest,
  TransactionResponse,
  TransactionStatus,
} from '../../../core/models/class/transaction.model';
import { CustomerService } from '../../../shared/services/customer.service';
import { MoneyHelper } from '../../../core/helpers/money.helper';
import { DataService } from '../../../shared/services/data.service';
import { SnackBarService } from '../../../shared/services/snackbar.service';
import { DownloadHelper } from '../../../core/helpers/file-download-helper';
import { StringHelper } from '../../../core/helpers/strings-helper';
import { SNACKBAR_CLASSE } from '../../../core/constants/snackbar.constant';
import { BaseTableComponent } from '../../../shared/ui-elements/base-table/base-table-component';
import { FilterHeaderComponent } from '../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../shared/components/custom-table/custom-table';
import { MomentDatePipe } from '../../../shared/pipes/moment-date.pipe';
import { RemoveUnderscorePipe } from '../../../shared/pipes/remove-underscore.pipe';
import { CustomEmptyStateComponent, EmptyStateModel } from '../../../shared/components/custom-empty-state/custom-empty-state.component';
import { DateRangePickerDialog } from '../../analytics/components/date-range-picker/date-range-picker';
import { TransactionDetails } from '../../transactions/components/transaction-details/transaction-details';
import { DomSanitizer } from '@angular/platform-browser';

Chart.register(CategoryScale, LinearScale, BarElement, BarController, Title, Tooltip, Legend);

@Component({
  selector: 'app-dashboard-home',
  imports: [
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    FilterHeaderComponent,
    CustomTableComponent,
    MomentDatePipe,
    RemoveUnderscorePipe,
    CustomEmptyStateComponent,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class DashboardHome
  extends BaseTableComponent<TransactionResponse>
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChildren('chartCanvas') canvasRefs!: QueryList<ElementRef<HTMLCanvasElement>>;

  readonly dashboardStore = inject(DashboardStore);
  private readonly customerService = inject(CustomerService);
  private readonly dataService = inject(DataService);
  private readonly snackBar = inject(SnackBarService);
  private readonly dialog = inject(MatDialog);
  private readonly iconRegistry = inject(MatIconRegistry);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly router = inject(Router);
  private readonly destroy$ = new Subject<void>();

  activePeriod = signal<DashboardPeriod>('LAST_3_MONTHS');
  customRange = signal<{ startDate: string; endDate: string } | null>(null);
  summary = signal<DashboardSummary | null>(null);
  trendData = signal<CustomerCountTrendPoint[]>([]);
  periodDropdownOpen = signal(false);

  readonly periods = DASHBOARD_PERIODS;
  readonly TransactionStatus = TransactionStatus;

  tableRequest = new TransactionRequest();
  emptyState: EmptyStateModel = {
    title: 'It looks pretty empty here...',
    subtitle: `There are no transactions yet. They'd appear here.`,
  };

  readonly selectOptions = {
    title: 'Limit Scope',
    options: [
      {
        title: 'Status',
        formTitle: 'status',
        options: ['PENDING', 'SUCCESS', 'FAILED'],
      },
    ],
  };

  private charts: Map<string, Chart> = new Map();

  constructor() {
    super();

    effect(() => {
      if (this.dashboardStore.summarySuccess()) {
        this.summary.set(this.dashboardStore.summaryResponse());
        setTimeout(() => this.renderAllCharts(), 0);
      }
    });

    effect(() => {
      if (this.dashboardStore.trendSuccess()) {
        const raw = this.dashboardStore.trendResponse();
        const list: CustomerCountTrendPoint[] = Array.isArray(raw) ? raw : raw?.content ?? [];
        this.trendData.set(list);
        setTimeout(() => this.renderAllCharts(), 0);
      }
    });
  }

  get activePeriodLabel(): string {
    if (this.activePeriod() === 'CUSTOM') {
      const r = this.customRange();
      if (r) return `${moment(r.startDate).format('MMM DD, YYYY')} - ${moment(r.endDate).format('MMM DD, YYYY')}`;
    }
    return this.periods.find(p => p.value === this.activePeriod())?.label ?? 'Last 3 months';
  }

  get dateRangeDisplay(): string {
    const range = this.buildDateRange();
    return `${moment(range.startDate).format('MMM DD, YYYY')} - ${moment(range.endDate).format('MMM DD, YYYY')}`;
  }

  ngOnInit(): void {
    ['people', 'user-tag', 'briefcase-timer', 'ticket', 'moneys', 'trend-up'].forEach(name => {
      this.iconRegistry.addSvgIcon(
        name,
        this.sanitizer.bypassSecurityTrustResourceUrl(`assets/icons/${name}.svg`),
      );
    });
    this.loadAll();
  }

  ngAfterViewInit(): void {
    this.canvasRefs.changes.pipe(takeUntil(this.destroy$)).subscribe(() => {
      setTimeout(() => {
        if (!this.dashboardStore.summaryLoading() && !this.dashboardStore.trendLoading()) {
          this.renderAllCharts();
        }
      }, 0);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.charts.forEach(c => c.destroy());
    this.dashboardStore.reset();
  }

  selectPeriod(period: DashboardPeriod): void {
    this.periodDropdownOpen.set(false);
    if (period === 'CUSTOM') {
      this.openDatePicker();
      return;
    }
    this.activePeriod.set(period);
    this.customRange.set(null);
    this.loadAll();
  }

  togglePeriodDropdown(): void {
    this.periodDropdownOpen.update(v => !v);
  }

  @HostListener('document:click', ['$event.target'])
  onDocumentClick(target: EventTarget | null): void {
    if (!(target as HTMLElement)?.closest?.('.period-dropdown-wrap')) {
      this.periodDropdownOpen.set(false);
    }
  }

  openDatePicker(): void {
    const current = this.customRange();
    const ref = this.dialog.open(DateRangePickerDialog, {
      panelClass: 'analytics-dialog',
      width: '680px',
      maxWidth: '95vw',
      data: {
        from: current?.startDate ?? null,
        to: current?.endDate ?? null,
        maxDate: moment().format('YYYY-MM-DD'),
      },
    });
    ref.afterClosed().subscribe((result: { from: string; to: string } | null) => {
      if (result) {
        this.activePeriod.set('CUSTOM');
        this.customRange.set({ startDate: result.from, endDate: result.to });
        this.loadAll();
      }
    });
  }

  viewTransactionDetails(transaction: TransactionResponse): void {
    this.dialog.open(TransactionDetails, {
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      data: { transaction },
    });
  }

  navigateToTransactions(): void {
    this.router.navigate(['/app/transactions/all-transactions']);
  }

  handleFilterByName(searchTerm: string): void {
    this.tableRequest.searchTerm = searchTerm;
    this.page = 0;
    this.loadData();
  }

  getTableDataByFilters(params: any): void {
    this.tableRequest.status = params.status;
    this.page = 0;
    this.loadData();
  }

  handleFileSelect(): void {
    if (this.dataService.exporting()) return;
    this.dataService.setExporting(true);

    this.customerService
      .exportTransaction(StringHelper.removeEmptyProperties(this.tableRequest))
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.dataService.setExporting(false)),
      )
      .subscribe({
        next: (res) => {
          DownloadHelper.saveBlobResponse(res);
          this.snackBar.openSnackBar('Transactions export successful', SNACKBAR_CLASSE.SUCCESS);
        },
        error: () => {
          this.snackBar.openSnackBar('Export failed.', SNACKBAR_CLASSE.ERROR);
        },
      });
  }

  formatCurrency(value: number | undefined | null): string {
    return MoneyHelper.formatMoney(Number(value ?? 0) || 0);
  }

  formatNumber(value: number | undefined | null): string {
    if (value == null) return '0';
    return Number(value).toLocaleString('en-NG');
  }

  get netFlowDirection(): 'UP' | 'DOWN' | null {
    const flow = this.summary()?.netFlow;
    if (flow == null) return null;
    if (flow > 0) return 'UP';
    if (flow < 0) return 'DOWN';
    return null;
  }

  private formatPeriodLabel(period: string): string {
    return moment(period, 'YYYY-MM-DD').format('MMM YYYY');
  }

  private buildDateRange(): DashboardDateRange {
    const period = this.activePeriod();
    const custom = this.customRange();
    const today = moment();

    if (period === 'CUSTOM' && custom) return custom;

    let startDate: string;
    switch (period) {
      case 'LAST_6_MONTHS':
        startDate = today.clone().subtract(6, 'months').startOf('month').format('YYYY-MM-DD');
        break;
      case 'LAST_1_YEAR':
        startDate = today.clone().subtract(1, 'year').startOf('month').format('YYYY-MM-DD');
        break;
      default:
        startDate = today.clone().subtract(3, 'months').startOf('month').format('YYYY-MM-DD');
    }

    return { startDate, endDate: today.format('YYYY-MM-DD') };
  }

  private loadAll(): void {
    const range = this.buildDateRange();
    this.dashboardStore.getSummary(range);
    this.dashboardStore.getCustomerCountTrend(range);
    this.loadTransactions();
  }

  private loadTransactions(): void {
    this.page = 0;
    this.loadDataCallBack = (page, pageSize) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.customerService.getCustomerTransaction(this.tableRequest);
    };
    this.loadData();
  }

  private destroyChart(id: string): void {
    const existing = this.charts.get(id);
    if (existing) {
      existing.destroy();
      this.charts.delete(id);
    }
  }

  private getCanvas(id: string): HTMLCanvasElement | null {
    return this.canvasRefs?.find(r => r.nativeElement.id === id)?.nativeElement ?? null;
  }

  private renderAllCharts(): void {
    this.renderAumChart();
    this.renderCustomerCountChart();
  }

  private barChartOptions(yTickCallback?: (v: any) => string): any {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1e1b18',
          titleColor: '#8f8c89',
          bodyColor: '#fff',
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            title: (items: any[]) => items[0]?.label ?? '',
            label: (ctx: any) => {
              const val = yTickCallback ? yTickCallback(ctx.parsed.y) : ctx.parsed.y;
              return ` Value\n ${val}`;
            },
          },
        },
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#8f8c89', font: { size: 10 } } },
        y: {
          grid: { color: 'rgba(128,128,128,0.1)' },
          ticks: {
            color: '#8f8c89',
            font: { size: 10 },
            callback: yTickCallback ?? ((v: any) => String(v)),
          },
        },
      },
    };
  }

  private renderAumChart(): void {
    const id = 'aumBarChart';
    this.destroyChart(id);
    const canvas = this.getCanvas(id);
    if (!canvas) return;

    const aum = this.summary()?.assetsUnderManagement ?? 0;
    const trend = this.trendData();
    const labels = trend.length
      ? trend.map(p => this.formatPeriodLabel(p.period))
      : [moment().format('MMM YYYY')];
    const values = labels.map(() => aum);

    this.charts.set(id, new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [{ label: 'AUM', data: values, backgroundColor: '#e8ab38', borderRadius: 4, borderSkipped: false }],
      },
      options: this.barChartOptions((v: any) => {
        const n = Number(v);
        if (n >= 1_000_000) return `₦${(n / 1_000_000).toFixed(1)}M`;
        if (n >= 1_000) return `₦${(n / 1_000).toFixed(1)}K`;
        return `₦${n}`;
      }),
    }));
  }

  private renderCustomerCountChart(): void {
    const id = 'customerCountChart';
    this.destroyChart(id);
    const canvas = this.getCanvas(id);
    if (!canvas) return;

    const points = this.trendData();
    this.charts.set(id, new Chart(canvas, {
      type: 'bar',
      data: {
        labels: points.map(p => this.formatPeriodLabel(p.period)),
        datasets: [{ label: 'Customers', data: points.map(p => p.count ?? 0), backgroundColor: '#e8ab38', borderRadius: 4, borderSkipped: false }],
      },
      options: this.barChartOptions(),
    }));
  }
}

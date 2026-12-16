import {
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  QueryList,
  signal,
  ViewChildren,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { MatDialog } from '@angular/material/dialog';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  LineElement,
  LineController,
  PointElement,
  ArcElement,
  DoughnutController,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import moment from 'moment';
import { Subject, takeUntil } from 'rxjs';

import { AnalyticsStore } from '../../../store/analytics/analytics.store';
import {
  AnalyticsData,
  AumByCategoryEntry,
  AnalyticsGranularity,
  AnalyticsRequest,
  PRODUCT_CATEGORY_COLORS,
  PRODUCT_CATEGORY_LABELS,
  ProductCategoryDataPoint,
} from '../../../core/models/class/analytics.model';
import { MoneyHelper } from '../../../core/helpers/money.helper';
import { DateRangePickerDialog } from '../components/date-range-picker/date-range-picker';
import {
  ChartDetailModal,
  ChartDetailData,
} from '../components/chart-detail-modal/chart-detail-modal';

Chart.register(
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  LineElement,
  LineController,
  PointElement,
  ArcElement,
  DoughnutController,
  Title,
  Tooltip,
  Legend,
  Filler,
);

type PeriodFilter = 'LAST_3_MONTHS' | 'LAST_6_MONTHS' | 'LAST_1_YEAR' | 'CUSTOM';

const PRODUCT_CATEGORY_KEYS = [
  'MMF',
  'MONEY_MARKET_FUNDS',
  'MUTUAL_FUNDS',
  'EQUITIES',
  'ETFS',
  'ETF',
  'REITS',
  'REIT',
  'ALTERNATIVE_INVESTMENT',
  'TREASURY_BILLS',
  'FIXED_INCOME',
  'BONDS',
  'FIXED_DEPOSIT',
  'Uncategorised',
  'UNCATEGORISED',
];

@Component({
  selector: 'app-analytics-home',
  imports: [CommonModule, MatIconModule, NgxSkeletonLoaderModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class AnalyticsHome implements OnInit, AfterViewInit, OnDestroy {
  @ViewChildren('chartCanvas') canvasRefs!: QueryList<ElementRef<HTMLCanvasElement>>;

  readonly analyticsStore = inject(AnalyticsStore);
  private readonly dialog = inject(MatDialog);
  private readonly iconRegistry = inject(MatIconRegistry);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly destroy$ = new Subject<void>();

  activePeriod = signal<PeriodFilter>('LAST_3_MONTHS');
  customRange = signal<{ from: string; to: string } | null>(null);
  granularity = signal<AnalyticsGranularity>('MONTHLY');
  analyticsData = signal<AnalyticsData | null>(null);

  monthlyBreakdownPage = signal(0);
  readonly monthlyPageSize = 3;

  monthlyBreakdownPages = computed(() => {
    const data = this.analyticsData()?.flows ?? [];
    return Math.max(1, Math.ceil(data.length / this.monthlyPageSize));
  });

  monthlyBreakdownItems = computed(() => {
    const data = this.analyticsData()?.flows ?? [];
    const start = this.monthlyBreakdownPage() * this.monthlyPageSize;
    return data.slice(start, start + this.monthlyPageSize);
  });

  private charts: Map<string, Chart> = new Map();
  private chartsInitialized = false;

  constructor() {
    effect(() => {
      if (this.analyticsStore.success()) {
        this.analyticsData.set(this.analyticsStore.response());
        this.analyticsStore.resetSuccessState();
        setTimeout(() => this.renderAllCharts(), 0);
      }
    });
  }

  readonly periodFilters: { label: string; value: PeriodFilter }[] = [
    { label: 'Last 3 months', value: 'LAST_3_MONTHS' },
    { label: 'Last 6 months', value: 'LAST_6_MONTHS' },
    { label: 'Last 1 year', value: 'LAST_1_YEAR' },
    { label: 'Custom range', value: 'CUSTOM' },
  ];

  productCategoryLegends = computed(() => {
    const data = this.analyticsData();
    if (!data) return [];
    const aumData = data.aumByCategory ?? [];
    if (!aumData.length) return Object.keys(PRODUCT_CATEGORY_COLORS).slice(0, 9).map(k => ({
      key: k,
      label: PRODUCT_CATEGORY_LABELS[k] || k,
      color: PRODUCT_CATEGORY_COLORS[k],
    }));
    const keys = new Set<string>();
    aumData.forEach(entry => {
      (entry.categories ?? []).forEach(c => keys.add(c.categoryName));
    });
    return Array.from(keys).map(k => ({
      key: k,
      label: PRODUCT_CATEGORY_LABELS[k] || k,
      color: PRODUCT_CATEGORY_COLORS[k] || '#e8ab38',
    }));
  });

  ngOnInit(): void {
    ['moneys', 'trend-up'].forEach(name => {
      this.iconRegistry.addSvgIcon(
        name,
        this.sanitizer.bypassSecurityTrustResourceUrl(`assets/icons/${name}.svg`),
      );
    });
    this.loadAnalytics();
  }

  ngAfterViewInit(): void {
    this.chartsInitialized = true;
    this.canvasRefs.changes
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        // Defer until after browser layout so canvases have real dimensions
        setTimeout(() => {
          if (this.analyticsData() && !this.analyticsStore.loading()) {
            this.renderAllCharts();
          }
        }, 0);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.charts.forEach(c => c.destroy());
  }

  selectPeriod(period: PeriodFilter): void {
    if (period === 'CUSTOM') {
      this.openDateRangePicker();
      return;
    }
    this.activePeriod.set(period);
    this.customRange.set(null);
    this.loadAnalytics();
  }

  private openDateRangePicker(): void {
    const current = this.customRange();
    const ref = this.dialog.open(DateRangePickerDialog, {
      panelClass: 'analytics-dialog',
      width: '680px',
      maxWidth: '95vw',
      data: current,
    });
    ref.afterClosed().subscribe((result: { from: string; to: string } | null) => {
      if (result) {
        this.activePeriod.set('CUSTOM');
        this.customRange.set(result);
        this.loadAnalytics();
      }
    });
  }

  private buildRequest(): AnalyticsRequest {
    const period = this.activePeriod();
    const custom = this.customRange();
    const today = moment();

    let from: string;
    if (period === 'CUSTOM' && custom) {
      return new AnalyticsRequest({
        from: custom.from,
        to: custom.to,
        granularity: this.granularity(),
      });
    }

    switch (period) {
      case 'LAST_3_MONTHS':
        from = today.clone().subtract(3, 'months').startOf('month').format('YYYY-MM-DD');
        break;
      case 'LAST_6_MONTHS':
        from = today.clone().subtract(6, 'months').startOf('month').format('YYYY-MM-DD');
        break;
      case 'LAST_1_YEAR':
        from = today.clone().subtract(1, 'year').startOf('month').format('YYYY-MM-DD');
        break;
      default:
        from = today.clone().subtract(3, 'months').startOf('month').format('YYYY-MM-DD');
    }

    return new AnalyticsRequest({
      from,
      to: today.format('YYYY-MM-DD'),
      granularity: this.granularity(),
    });
  }

  private loadAnalytics(): void {
    this.monthlyBreakdownPage.set(0);
    this.analyticsStore.getAnalytics(this.buildRequest());
  }

  private destroyChart(id: string): void {
    const existing = this.charts.get(id);
    if (existing) {
      existing.destroy();
      this.charts.delete(id);
    }
  }

  private getCanvas(id: string): HTMLCanvasElement | null {
    const el = this.canvasRefs?.find(r => r.nativeElement.id === id);
    return el?.nativeElement ?? null;
  }

  formatPeriod(periodStart: string): string {
    return periodStart ? moment(periodStart, 'YYYY-MM-DD').format('MMM YYYY') : '';
  }

  get activeProductsPercent(): number {
    const ps = this.analyticsData()?.productStatus;
    if (!ps) return 0;
    const total = ps.activeCount + ps.disabledCount;
    return total > 0 ? Math.round((ps.activeCount / total) * 100) : 0;
  }

  get disabledProductsPercent(): number {
    return 100 - this.activeProductsPercent;
  }

  get newInvestorsPercent(): number {
    const im = this.analyticsData()?.investorMix;
    if (!im) return 0;
    const total = im.newInvestors + im.repeatInvestors;
    return total > 0 ? Math.round((im.newInvestors / total) * 100) : 0;
  }

  get repeatInvestorsPercent(): number {
    return 100 - this.newInvestorsPercent;
  }

  private asTrendPoints(entries: AumByCategoryEntry[]): ProductCategoryDataPoint[] {
    return (entries ?? []).map(entry => {
      const point: ProductCategoryDataPoint = { period: this.formatPeriod(entry.month) };
      (entry.categories ?? []).forEach(c => { point[c.categoryName] = c.amount ?? 0; });
      return point;
    });
  }

  private renderAllCharts(): void {
    const data = this.analyticsData();
    if (!data) return;

    this.renderNetInflowsChart(data);
    this.renderAumChart(data);
    this.renderVolumeChart(data);
    this.renderNewCustomersChart(data);
    this.renderCurrencyChart(data);
    this.renderActiveDisabledChart(data);
    this.renderNewRepeatChart(data);
    this.renderVolumeByProductChart(data);
  }

  private renderNetInflowsChart(data: AnalyticsData): void {
    const id = 'netInflowsChart';
    this.destroyChart(id);
    const canvas = this.getCanvas(id);
    if (!canvas) return;

    const points = data.flows ?? [];
    const labels = points.map(p => this.formatPeriod(p.periodStart));
    const purchases = points.map(p => p.purchases ?? 0);
    const liquidations = points.map(p => p.liquidations ?? 0);

    this.charts.set(
      id,
      new Chart(canvas, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Investment Purchases',
              data: purchases,
              borderColor: '#e8ab38',
              backgroundColor: 'rgba(232,171,56,0.08)',
              pointBackgroundColor: '#e8ab38',
              pointRadius: 4,
              tension: 0.3,
              fill: false,
            },
            {
              label: 'Liquidations',
              data: liquidations,
              borderColor: '#22c55e',
              backgroundColor: 'rgba(34,197,94,0.08)',
              pointBackgroundColor: '#22c55e',
              pointRadius: 4,
              tension: 0.3,
              fill: false,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#1e1b18',
              titleColor: '#8f8c89',
              bodyColor: '#fff',
              padding: 12,
              cornerRadius: 8,
              callbacks: {
                title: (items) => items[0]?.label ?? '',
                label: (ctx) => {
                  const label = ctx.dataset.label === 'Investment Purchases' ? 'Purchases' : 'Liquidations';
                  return `${label}\n₦${Number(ctx.parsed.y).toLocaleString('en-NG')}`;
                },
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#8f8c89', font: { size: 10 } },
            },
            y: {
              grid: { color: 'rgba(128,128,128,0.1)' },
              ticks: {
                color: '#8f8c89',
                font: { size: 10 },
                callback: (v) => {
                  const n = Number(v);
                  if (n >= 1_000_000) return `${n / 1_000_000}M`;
                  if (n >= 1_000) return `${n / 1_000}K`;
                  return String(n);
                },
              },
            },
          },
        },
      }),
    );
  }

  private buildStackedDatasets(dataPoints: ProductCategoryDataPoint[]): {
    labels: string[];
    datasets: any[];
  } {
    if (!dataPoints?.length) return { labels: [], datasets: [] };

    const labels = dataPoints.map(d => d['period'] as string);
    const categoryKeys = Array.from(
      new Set(
        dataPoints.flatMap(d =>
          Object.keys(d).filter(k => k !== 'period'),
        ),
      ),
    );

    const datasets = categoryKeys.map(key => ({
      label: PRODUCT_CATEGORY_LABELS[key] || key,
      data: dataPoints.map(d => (d[key] as number) ?? 0),
      backgroundColor: PRODUCT_CATEGORY_COLORS[key] || '#e8ab38',
      stack: 'stack',
      borderRadius: 2,
    }));

    return { labels, datasets };
  }

  private renderAumChart(data: AnalyticsData): void {
    const id = 'aumChart';
    this.destroyChart(id);
    const canvas = this.getCanvas(id);
    if (!canvas) return;

    const trendPoints = this.asTrendPoints(data.aumByCategory);
    const { labels, datasets } = this.buildStackedDatasets(trendPoints);

    this.charts.set(
      id,
      new Chart(canvas, {
        type: 'bar',
        data: { labels, datasets },
        options: this.stackedBarOptions('₦', (ctx) => {
          const period = labels[ctx.dataIndex];
          const periodData = trendPoints.find(d => d['period'] === period);
          if (periodData) this.openChartDetail('AUM by Product Category', period, periodData);
        }),
      }),
    );
  }

  private renderVolumeChart(data: AnalyticsData): void {
    const id = 'volumeChart';
    this.destroyChart(id);
    const canvas = this.getCanvas(id);
    if (!canvas) return;

    const trendPoints = this.asTrendPoints(data.volumeByCategory);
    const { labels, datasets } = this.buildStackedDatasets(trendPoints);

    this.charts.set(
      id,
      new Chart(canvas, {
        type: 'bar',
        data: { labels, datasets },
        options: this.stackedBarOptions('₦', (ctx) => {
          const period = labels[ctx.dataIndex];
          const periodData = trendPoints.find(d => d['period'] === period);
          if (periodData) this.openChartDetail('Volume by Product Category', period, periodData);
        }),
      }),
    );
  }

  private stackedBarOptions(currencySymbol: string, onClick?: (ctx: any) => void): any {
    return {
      responsive: true,
      maintainAspectRatio: false,
      onClick: (_: any, elements: any[]) => {
        if (onClick && elements.length) onClick(elements[0]);
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1e1b18',
          titleColor: '#8f8c89',
          bodyColor: '#fff',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx: any) =>
              ` ${ctx.dataset.label}: ${currencySymbol}${Number(ctx.parsed.y).toLocaleString('en-NG')}`,
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          grid: { display: false },
          ticks: { color: '#8f8c89', font: { size: 10 } },
        },
        y: {
          stacked: true,
          grid: { color: 'rgba(128,128,128,0.1)' },
          ticks: {
            color: '#8f8c89',
            font: { size: 10 },
            callback: (v: any) => {
              const n = Number(v);
              if (n >= 1_000_000) return `${n / 1_000_000}M`;
              if (n >= 1_000) return `${n / 1_000}K`;
              return String(n);
            },
          },
        },
      },
    };
  }

  private renderNewCustomersChart(data: AnalyticsData): void {
    const id = 'newCustomersChart';
    this.destroyChart(id);
    const canvas = this.getCanvas(id);
    if (!canvas) return;

    const points = data.newCustomers ?? [];
    const labels = points.map(p => this.formatPeriod(p.periodStart));
    const counts = points.map(p => p.count ?? 0);

    this.charts.set(
      id,
      new Chart(canvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'New Customers',
              data: counts,
              backgroundColor: '#e8ab38',
              borderRadius: 4,
              borderSkipped: false,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#1e1b18',
              titleColor: '#8f8c89',
              bodyColor: '#fff',
              padding: 10,
              cornerRadius: 8,
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#8f8c89', font: { size: 10 } },
            },
            y: {
              grid: { color: 'rgba(128,128,128,0.1)' },
              ticks: { color: '#8f8c89', font: { size: 10 } },
            },
          },
        },
      }),
    );
  }

  private renderDonutChart(
    id: string,
    labels: string[],
    data: number[],
    colors: string[],
    centerLabel: string,
  ): void {
    this.destroyChart(id);
    const canvas = this.getCanvas(id);
    if (!canvas) return;

    this.charts.set(
      id,
      new Chart(canvas, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{ data, backgroundColor: colors, borderWidth: 0, hoverOffset: 4 }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#1e1b18',
              titleColor: '#8f8c89',
              bodyColor: '#fff',
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label: (ctx) => ` ${ctx.label}: ${ctx.parsed}%`,
              },
            },
          },
        },
        plugins: [
          {
            id: `centerText-${id}`,
            afterDraw(chart) {
              const { ctx, chartArea } = chart;
              const cx = (chartArea.left + chartArea.right) / 2;
              const cy = (chartArea.top + chartArea.bottom) / 2;
              const total = (chart.data.datasets[0].data as number[]).reduce((a, b) => a + b, 0);
              ctx.save();
              ctx.font = 'bold 16px sans-serif';
              ctx.fillStyle = '#dcdad6';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(`${total}%`, cx, cy - 8);
              ctx.font = '11px sans-serif';
              ctx.fillStyle = '#8f8c89';
              ctx.fillText(centerLabel, cx, cy + 10);
              ctx.restore();
            },
          },
        ],
      }),
    );
  }

  private renderCurrencyChart(data: AnalyticsData): void {
    const items = data.currencyExposure ?? [];
    this.renderDonutChart(
      'currencyChart',
      items.map(i => i.currency),
      items.map(i => i.percentage),
      ['#e8ab38', '#22c55e'],
      'Currency',
    );
  }

  private renderActiveDisabledChart(data: AnalyticsData): void {
    this.renderDonutChart(
      'activeDisabledChart',
      ['Active', 'Disabled'],
      [this.activeProductsPercent, this.disabledProductsPercent],
      ['#22c55e', '#ef4444'],
      'Products',
    );
  }

  private renderNewRepeatChart(data: AnalyticsData): void {
    this.renderDonutChart(
      'newRepeatChart',
      ['New', 'Repeat'],
      [this.newInvestorsPercent, this.repeatInvestorsPercent],
      ['#e8ab38', '#22c55e'],
      'Investors',
    );
  }

  private renderVolumeByProductChart(data: AnalyticsData): void {
    const id = 'volumeByProductChart';
    this.destroyChart(id);
    const canvas = this.getCanvas(id);
    if (!canvas) return;

    const items = data.volumeShareByCategory ?? [];
    const colors = items.map(i => PRODUCT_CATEGORY_COLORS[i.categoryName] || '#e8ab38');
    const labels = items.map(i => PRODUCT_CATEGORY_LABELS[i.categoryName] || i.categoryName);
    const values = items.map(i => i.amount);

    this.charts.set(id, new Chart(canvas, {
      type: 'doughnut',
      data: { labels, datasets: [{ data: values, backgroundColor: colors, borderWidth: 0, hoverOffset: 4 }] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1e1b18',
            titleColor: '#8f8c89',
            bodyColor: '#fff',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              title: () => 'Value',
              label: (ctx) => ` ₦${Number(ctx.parsed).toLocaleString('en-NG')}`,
            },
          },
        },
      },
      plugins: [{
        id: `centerText-${id}`,
        afterDraw(chart) {
          const { ctx, chartArea } = chart;
          const cx = (chartArea.left + chartArea.right) / 2;
          const cy = (chartArea.top + chartArea.bottom) / 2;
          const total = (chart.data.datasets[0].data as number[]).reduce((a: number, b: any) => a + Number(b), 0);
          ctx.save();
          ctx.font = 'bold 14px sans-serif';
          ctx.fillStyle = '#dcdad6';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`₦${total >= 1_000_000 ? (total / 1_000_000).toFixed(1) + 'M' : total.toLocaleString()}`, cx, cy - 8);
          ctx.font = '11px sans-serif';
          ctx.fillStyle = '#8f8c89';
          ctx.fillText('Volume', cx, cy + 10);
          ctx.restore();
        },
      }],
    }));
  }

  private openChartDetail(title: string, period: string, periodData: ProductCategoryDataPoint): void {
    const categories = Object.keys(periodData)
      .filter(k => k !== 'period')
      .map(k => ({ key: k, value: (periodData[k] as number) ?? 0 }))
      .filter(c => c.value > 0);

    const data: ChartDetailData = { title, period, categories };
    this.dialog.open(ChartDetailModal, {
      panelClass: 'analytics-dialog',
      data,
    });
  }

  prevMonthlyPage(): void {
    if (this.monthlyBreakdownPage() > 0) {
      this.monthlyBreakdownPage.update(p => p - 1);
    }
  }

  nextMonthlyPage(): void {
    if (this.monthlyBreakdownPage() < this.monthlyBreakdownPages() - 1) {
      this.monthlyBreakdownPage.update(p => p + 1);
    }
  }

  formatCurrency(value: number | undefined | null): string {
    return MoneyHelper.formatMoney(Number(value ?? 0) || 0);
  }

  formatPercent(value: number | undefined | null): string {
    if (value == null) return '0%';
    return `${Math.abs(value)}%`;
  }

  isPositiveChange(value: number | undefined | null): boolean {
    return (value ?? 0) >= 0;
  }

  getCategoryColor(key: string): string {
    return PRODUCT_CATEGORY_COLORS[key] || '#e8ab38';
  }

  getCategoryLabel(key: string): string {
    return PRODUCT_CATEGORY_LABELS[key] || key;
  }
}

import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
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
import { PRODUCT_CATEGORY_COLORS, PRODUCT_CATEGORY_LABELS } from '../../../../core/models/class/analytics.model';

Chart.register(CategoryScale, LinearScale, BarElement, BarController, Title, Tooltip, Legend);

export interface ChartDetailData {
  title: string;
  period: string;
  categories: { key: string; value: number }[];
}

@Component({
  selector: 'app-chart-detail-modal',
  imports: [CommonModule, MatIconModule],
  templateUrl: './chart-detail-modal.html',
  styleUrl: './chart-detail-modal.scss',
})
export class ChartDetailModal implements AfterViewInit, OnDestroy {
  @ViewChild('detailCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly dialogRef = inject(MatDialogRef<ChartDetailModal>);
  readonly data: ChartDetailData = inject(MAT_DIALOG_DATA);

  private chart?: Chart;

  ngAfterViewInit(): void {
    this.initChart();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private initChart(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const labels = this.data.categories.map(
      (c) => PRODUCT_CATEGORY_LABELS[c.key] || c.key,
    );
    const values = this.data.categories.map((c) => c.value);
    const colors = this.data.categories.map(
      (c) => PRODUCT_CATEGORY_COLORS[c.key] || '#e8ab38',
    );

    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Value',
            data: values,
            backgroundColor: colors,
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
            padding: 12,
            cornerRadius: 8,
            callbacks: {
              title: () => 'Value',
              label: (ctx) =>
                `₦${Number(ctx.parsed.y).toLocaleString('en-NG')}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#8f8c89', font: { size: 11 } },
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: {
              color: '#8f8c89',
              font: { size: 11 },
              callback: (v) => `${Number(v) / 1_000_000}M`,
            },
          },
        },
      },
    });
  }

  close(): void {
    this.dialogRef.close();
  }
}

import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { FilterHeaderComponent } from '../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../shared/components/custom-table/custom-table';
import { PushNotificationStore } from '../../../store/push-notification/push-notification.store';
import { PushNotificationService } from '../../../shared/services/push-notification.service';
import { PushNotificationDto, PushNotificationStatus } from '../../../core/models/class/push-notification.model';
import { DownloadHelper } from '../../../core/helpers/file-download-helper';
import moment from 'moment';

@Component({
  selector: 'app-notifications-details',
  imports: [CommonModule, NgxSkeletonLoaderModule, CustomButtonComponent, CustomBackButtonComponent, FilterHeaderComponent, CustomTableComponent],
  templateUrl: './details.html',
  styleUrl: './details.scss',
})
export class NotificationsDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly pushService = inject(PushNotificationService);
  readonly store = inject(PushNotificationStore);

  notification = signal<PushNotificationDto | null>(null);
  exporting = signal(false);
  notificationId = signal('');

  readonly breadcrumb = signal<string[]>(['Push Notifications', '']);

  constructor() {
    effect(() => {
      if (this.store.success()) {
        const data = this.store.response() as PushNotificationDto;
        console.log(data)
        this.notification.set(data);
        this.breadcrumb.set(['Push Notifications', data?.title ?? '']);
        this.store.resetSuccessState();
      }
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.notificationId.set(id);
    this.store.getNotificationById(id);
  }

  formatDate(date?: string): string {
    if (!date) return '--';
    return moment(date).format('DD MMM, YYYY, hh:mma');
  }

  pushTimeLabel(n: PushNotificationDto): string {
    return n.scheduledAt ? 'Scheduled' : 'Instant';
  }

  audienceLabel(n: PushNotificationDto): string {
    if (n.audience === 'ALL_CUSTOMERS') return 'All customers';
    if (n.audience === 'SELECTED_CUSTOMERS') {
      const count = n.selectedCustomerCount ?? 0;
      return `${count} selected customer${count !== 1 ? 's' : ''}`;
    }
    return '--';
  }

  deviceTypesLabel(n: PushNotificationDto): string {
    return n.deviceTypes?.length ? n.deviceTypes.join(', ') : 'All devices';
  }

  recipientCountLabel(n: PushNotificationDto): string {
    if (n.recipientCount != null) return `${n.recipientCount} recipient${n.recipientCount !== 1 ? 's' : ''}`;
    if (n.audience === 'ALL_CUSTOMERS') return 'All customers';
    return '--';
  }

  statusClass(status: PushNotificationStatus): string {
    switch (status) {
      case 'SENT': return 'success';
      case 'SENDING': return 'pending';
      case 'SCHEDULED': return 'pending';
      case 'PENDING_APPROVAL': return 'pending';
      case 'FAILED':
      case 'DECLINED':
      case 'EXPIRED':
      case 'NO_RECIPIENTS': return 'fail';
      default: return '';
    }
  }

  exportReport(): void {
    this.exporting.set(true);
    this.pushService.exportNotifications().subscribe({
      next: (res: any) => {
        this.exporting.set(false);
        DownloadHelper.saveBlobResponse(res, 'notification-report.csv');
      },
      error: () => this.exporting.set(false),
    });
  }
}

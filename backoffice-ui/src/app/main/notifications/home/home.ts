import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { PushNotificationStore } from '../../../store/push-notification/push-notification.store';
import { PushNotificationDto } from '../../../core/models/class/push-notification.model';

@Component({
  selector: 'app-notifications-home',
  imports: [CommonModule, MatIconModule, MatMenuModule, NgxSkeletonLoaderModule, CustomButtonComponent],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class NotificationsHome implements OnInit {
  private readonly router = inject(Router);
  readonly store = inject(PushNotificationStore);

  notifications = signal<PushNotificationDto[]>([]);

  constructor() {
    effect(() => {
      if (this.store.success()) {
        const data = this.store.response();
        this.notifications.set(Array.isArray(data?.content) ? data.content : (Array.isArray(data) ? data : []));
        this.store.resetSuccessState();
      }
    });
  }

  ngOnInit(): void {
    this.store.getNotifications({ pageNumber: 0, pageSize: 50 });
  }

  createNotification() {
    this.router.navigate(['/app/notifications/create']);
  }

  viewDetails(id: string) {
    this.router.navigate(['/app/notifications/details', id]);
  }

  recipientLabel(n: PushNotificationDto): string {
    if (n.audience === 'ALL_CUSTOMERS') return 'All users';
    if (n.recipientCount != null) return `${n.recipientCount} users`;
    return '--';
  }
}

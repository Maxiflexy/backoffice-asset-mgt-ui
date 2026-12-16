export type PushNotificationStatus =
  | 'PENDING_APPROVAL'
  | 'DECLINED'
  | 'SCHEDULED'
  | 'SENDING'
  | 'SENT'
  | 'NO_RECIPIENTS'
  | 'FAILED'
  | 'EXPIRED';

export type PushNotificationAudience = 'ALL_CUSTOMERS' | 'SELECTED_CUSTOMERS';

export interface PushNotificationDto {
  id: string;
  title: string;
  body: string;
  imageLink?: string;
  audience?: PushNotificationAudience;
  selectedCustomerCount?: number;
  deviceTypes?: DeviceType[];
  status: PushNotificationStatus;
  statusDescription?: string;
  scheduledAt?: string;
  sentAt?: string;
  recipientCount?: number;
  createdAt?: string;
}

export type DeviceType = 'ANDROID' | 'IOS';

export interface CreatePushNotificationRequest {
  title: string;
  body: string;
  imageLink?: string;
  scheduledAt?: string;
  deviceTypes?: DeviceType[];
  customerIds?: string[];
}

export interface PushNotificationFilterRequest {
  searchTerm?: string;
  status?: PushNotificationStatus;
  startDate?: string;
  endDate?: string;
  pageNumber?: number;
  pageSize?: number;
}

import { Injectable, signal } from '@angular/core';
import { CustomerKyc } from '../../../core/models/class/customer-kyc.model';

/**
 * Shares the loaded KYC record between the detail page shell and its 6
 * routed tab children (they can't receive it via an @Input - each is loaded
 * by the router, not instantiated by the parent template).
 */
@Injectable({ providedIn: 'root' })
export class CustomerKycDetailContext {
  record = signal<CustomerKyc | null>(null);
  loading = signal(false);
  notFound = signal(false);
}

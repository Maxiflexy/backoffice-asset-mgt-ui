import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomTableComponent } from '../../../../../shared/components/custom-table/custom-table';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { CustomerService } from '../../../../../shared/services/customer.service';
import { CustomerEmergencyContact } from '../../../../../core/models/class/customer-investment.model';
import { EmergencyDetails } from './components/emergency-details/emergency-details';

@Component({
  selector: 'app-emergency-contacts',
  imports: [
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
  ],
  templateUrl: './emergency-contacts.html',
  styleUrl: './emergency-contacts.scss',
})
export class EmergencyContacts implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly customerService = inject(CustomerService);

  loading = signal(false);
  /** The API returns the single next-of-kin captured during KYC (or nothing). */
  contacts = signal<CustomerEmergencyContact[]>([]);
  emptyState: EmptyStateModel = new EmptyStateModel({
    title: 'It looks pretty empty here...',
    subtitle: 'This customer has not added an emergency contact yet.',
  });

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const customerId = params['id'];
      if (customerId) {
        this.load(customerId);
      }
    });
  }

  private load(customerId: string) {
    this.loading.set(true);
    this.customerService.getCustomerEmergencyContact(customerId).subscribe({
      next: (response: any) => {
        this.loading.set(false);
        const contact: CustomerEmergencyContact | undefined = response?.data;
        const hasData = !!contact && Object.values(contact).some((v) => !!v);
        this.contacts.set(hasData ? [contact!] : []);
      },
      error: () => {
        this.loading.set(false);
        this.contacts.set([]);
      },
    });
  }

  viewDetails(contact: CustomerEmergencyContact) {
    this.dialog.open(EmergencyDetails, {
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      data: { contact },
    });
  }
}

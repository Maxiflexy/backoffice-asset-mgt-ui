import { MaskPipe } from '../../../shared/pipes/mask.pipe';
import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { AvatarModule } from 'ngx-avatars';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationModal } from '../../../shared/components/confirmation-modal/confirmation-modal';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { CustomerDetailsTabs } from './customer-details-tabs/customer-details-tabs';
import { MatIcon } from '@angular/material/icon';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { GroupAssigning } from '../components/group-assigning/group-assigning';
import { CustomerService } from '../../../shared/services/customer.service';
import { Customer, CustomerStatus } from '../../../core/models/class/customer.model';
import { MatTooltip } from '@angular/material/tooltip';
import { CustomerStore } from '../../../store/customer/customer.store';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/services/data.service';
import { SNACKBAR_ICON } from '../../../core/constants/snackbar.constant';
import { FeatureDisplayDirective } from '../../../shared/directives/feature-display.directive';
import { PERMISSIONS } from '../../../core/constants/permissions.constant';

@Component({
  selector: 'app-customer-details',
  imports: [
    MaskPipe,
    CustomBackButtonComponent,
    CustomButtonComponent,
    AvatarModule,
    CustomerDetailsTabs,
    MatIcon,
    NgxSkeletonLoaderModule,
    MatTooltip,
    CommonModule,
    FeatureDisplayDirective,
  ],
  templateUrl: './customer-details.html',
  styleUrl: './customer-details.scss',
})
export class CustomerDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly customerService = inject(CustomerService);
  private readonly customerStore = inject(CustomerStore);
  private readonly dataService = inject(DataService);
  readonly permissions = PERMISSIONS;

  customer = signal<Customer | null>(null);
  loading = signal(false);

  private loadedId?: string;
  customerStatus = CustomerStatus;

  constructor() {
    effect(() => {
      if (this.customerStore.toggleSuccess()) {
        this.dialog.closeAll();
        this.openSuccessDialog(
          'Request sent for approval',
          `You have successfully initiated status toggle for this customer, waiting approval.`,
        );
        this.dataService.sendData({ loading: false });
        this.customerStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      if (!id) {
        this.customer.set(null);
        return;
      }
      // The tabs below re-navigate within this same route (preserving ?id=),
      // which re-emits queryParams - skip the refetch when it's unchanged.
      if (id === this.loadedId) {
        return;
      }
      this.loadedId = id;
      this.loadCustomer(id);
    });
  }

  private loadCustomer(id: string) {
    this.loading.set(true);
    this.customerService.getCustomerProfile(id).subscribe({
      next: (response: any) => {
        this.loading.set(false);
        this.customer.set(response?.data || null);
      },
      error: () => {
        this.loading.set(false);
        this.customer.set(null);
      },
    });
  }

  openSuccessDialog(title: string, description: string) {
    this.dialog.open(SuccessModal, {
      data: {
        title,
        description,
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
  }

  toggleCustomerStatus(): void {
    this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      width: '342px',
      data: {
        title: `${this.customer()?.status === 'ACTIVE' ? 'Disable' : 'Enable'} Customer?`,
        description: `You’re about to ${this.customer()?.status === 'ACTIVE' ? 'disable' : 'enable'} this customer.`,
        cancelBtnText: 'No, cancel',
        confirmBtnText: `Yes, ${this.customer()?.status === 'ACTIVE' ? 'disable' : 'enable'} customer`,
        callback: () => {
          this.customerStore.toggleCustomerStatus({
            id: this.customer()!.id,
            status: this.customer()?.status === 'ACTIVE' ? false : true,
          });
          this.dataService.sendData({ loading: true });
        },
      },
    });
  }

  disableCustomer(): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',

      data: {
        title: 'Disable Customer?',
        description: 'You’re about to disable this customer.',
        cancelBtnText: 'No, Cancel',
        confirmBtnText: 'Yes, Disable',
        callback: () => {
          dialogRef.close();
          this.openSuccessDialog(
            'Customer disabled',
            `You have successfully disabled this customer.`,
          );
        },
      },
    });
  }

  assignGroup() {
    this.dialog.open(GroupAssigning, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      autoFocus: false,
      data: { id: this.customer()!.id },
    });
  }

  downloadDetails() {}
}

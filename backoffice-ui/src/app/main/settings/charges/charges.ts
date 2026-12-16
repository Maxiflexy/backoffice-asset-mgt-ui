import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { ChargesResponse } from '../../../core/models/class/charges.model';
import { ChargesStore } from '../../../store/chrages/charges.store';
import { MatDialog } from '@angular/material/dialog';
import { ChargesDetails } from './components/charges-details/charges-details';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CreateCharges } from './components/create-charges/create-charges';
import { RemoveUnderscorePipe } from '../../../shared/pipes/remove-underscore.pipe';
import { ConfirmationModal } from '../../../shared/components/confirmation-modal/confirmation-modal';
import { DataService } from '../../../shared/services/data.service';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { SNACKBAR_ICON } from '../../../core/constants/snackbar.constant';
import { PERMISSIONS } from '../../../core/constants/permissions.constant';
import { FeatureDisplayDirective } from '../../../shared/directives/feature-display.directive';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';

@Component({
  selector: 'app-charges',
  imports: [
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    CustomButtonComponent,
    MatMenuModule,
    MatTooltipModule,
    RemoveUnderscorePipe,
    FeatureDisplayDirective,
    CustomBackButtonComponent,
  ],
  templateUrl: './charges.html',
  styleUrl: './charges.scss',
})
export class Charges implements OnInit {
  public readonly chargesStore = inject(ChargesStore);
  private readonly dialog = inject(MatDialog);
  private readonly dataService = inject(DataService);

  permissions = PERMISSIONS;

  charges = signal<ChargesResponse[]>([]);

  constructor() {
    effect(() => {
      if (this.chargesStore.success()) {
        this.charges.set(this.chargesStore.response());
        this.chargesStore.reset();
      }
    });

    effect(() => {
      if (this.chargesStore.deleteSuccess()) {
        this.openSuccessDialog(
          'Request sent for approval',
          `You have successfully sent a request to delete this charge. It’s awaiting approval.`,
        );
        this.dataService.sendData({ loading: false });
        this.chargesStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.chargesStore.getCharges();
  }

  viewDetails(charge: ChargesResponse) {
    this.dialog.open(ChargesDetails, {
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      data: { charge },
    });
  }

  createCharge() {
    this.dialog.open(CreateCharges, {
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
    });
  }

  editCharge(charge: ChargesResponse) {
    this.dialog.open(CreateCharges, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      data: { charge },
    });
  }

  deleteCharge(charge: ChargesResponse): void {
    this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: {
        title: 'Delete Charge?',
        description:
          'You’re about to delete this Charge. This is a permanent action and cannot be reversed.',
        cancelBtnText: 'No, cancel',
        confirmBtnText: 'Yes, delete Charge',
        callback: () => {
          this.chargesStore.deleteCharges(charge.transactionChargeId);
          this.dataService.sendData({ loading: true });
        },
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
      width: '342px',
    });
  }
}

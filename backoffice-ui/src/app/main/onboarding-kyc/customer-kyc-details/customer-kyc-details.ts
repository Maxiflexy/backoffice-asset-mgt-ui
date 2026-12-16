import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AvatarModule } from 'ngx-avatars';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { CustomerDetailsTabs } from './customer-details-tabs/customer-details-tabs';
import { DeclineARequest } from '../components/decline-a-request/decline-a-request';
import { CustomerKycService } from '../../../shared/services/customer-kyc.service';
import { CustomerKycDetailContext } from './customer-kyc-detail-context.service';
import { StringHelper } from '../../../core/helpers/strings-helper';
import { SnackBarService } from '../../../shared/services/snackbar.service';
import { FeatureDisplayDirective } from '../../../shared/directives/feature-display.directive';
import { PERMISSIONS } from '../../../core/constants/permissions.constant';

@Component({
  selector: 'app-customer-kyc-details',
  imports: [
    CustomBackButtonComponent,
    CustomButtonComponent,
    AvatarModule,
    CustomerDetailsTabs,
    MatIconModule,
    NgxSkeletonLoaderModule,
    FeatureDisplayDirective,
  ],
  templateUrl: './customer-kyc-details.html',
  styleUrl: './customer-kyc-details.scss',
})
export class CustomerKycDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly customerKycService = inject(CustomerKycService);
  private readonly snackBar = inject(SnackBarService);

  readonly permissions = PERMISSIONS;

  readonly context = inject(CustomerKycDetailContext);
  approving = signal(false);

  private loadedId?: string;

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      if (!id) {
        this.goBack();
        return;
      }
      // The tabs below re-navigate within this same route (preserving ?id=),
      // which re-emits queryParams - skip the refetch when it's unchanged.
      if (id === this.loadedId) {
        return;
      }
      this.loadedId = id;
      this.loadRecord(id);
    });
  }

  private loadRecord(id: string) {
    const cached = this.customerKycService.getCustomerKycById(id);
    if (cached) {
      this.context.record.set(cached);
      this.context.notFound.set(false);
      return;
    }

    // No GET-by-id endpoint exists yet - fall back to a larger fetch and
    // look the record up from there.
    this.context.loading.set(true);
    this.customerKycService.fetchAndCacheLargePage().subscribe({
      next: () => {
        this.context.loading.set(false);
        const found = this.customerKycService.getCustomerKycById(id);
        this.context.record.set(found);
        this.context.notFound.set(!found);
      },
      error: () => {
        this.context.loading.set(false);
        this.context.notFound.set(true);
      },
    });
  }

  goBack() {
    this.router.navigate(['/app/onboarding-kyc/home/kyc-verification']);
  }

  formatLabel(value?: string): string {
    return value ? StringHelper.toTitleCase(StringHelper.removeUnderScore(value)) : '—';
  }

  openSuccessDialog(title: string, description: string) {
    this.dialog.open(SuccessModal, {
      data: {
        title,
        description,
        icon: 'check-gold',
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

  approveKYC() {
    const record = this.context.record();
    if (!record?.customerUserId || record.kycStatus === 'MANDATORY_APPROVED' || this.approving()) {
      return;
    }
    const customerId = record.customerUserId;

    this.approving.set(true);
    this.customerKycService.treatCustomerKyc({ kycApproved: true }, customerId).subscribe({
      next: () => {
        this.approving.set(false);
        this.openSuccessDialog(
          'Request sent for approval',
          `You have successfully sent an approve request and it’s awaiting approval`,
        );
      },
      error: (err: any) => {
        this.approving.set(false);
        this.snackBar.openSnackBar(
          StringHelper.toTitleCase(StringHelper.getErrorMessage(err)),
          'error-snackbar',
        );
      },
    });
  }

  // No decline endpoint was supplied for customer KYC yet - stays local
  // (matching the mock-first pattern used elsewhere) until one is.

  decline() {
    if (this.context.record()?.kycStatus === 'MANDATORY_APPROVED') {
      return;
    }
    this.dialog.open(DeclineARequest, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: { id: this.context.record()?.customerUserId },
    });
  }
}

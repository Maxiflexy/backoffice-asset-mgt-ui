import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import {
  MatSlideToggle,
  MatSlideToggleChange,
  MatSlideToggleModule,
} from '@angular/material/slide-toggle';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomBackButtonComponent } from '../../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../../shared/components/custom-button/custom-button';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { FilterHeaderComponent } from '../../../../../shared/components/filter-header/filter-header';
import { ConfirmationModal } from '../../../../../shared/components/confirmation-modal/confirmation-modal';
import { SuccessModal } from '../../../../../shared/components/success-modal/success-modal';
import { BannerStore } from '../../../../../store/banner/banner.store';
import { DataService } from '../../../../../shared/services/data.service';
import { SNACKBAR_ICON } from '../../../../../core/constants/snackbar.constant';
import {
  BANNER_STATUS_FILTER_OPTIONS,
  Banner,
  CampaignStatus,
  getBannerStatusConfirmation,
} from '../../../../../core/models/class/banner.model';

@Component({
  selector: 'app-banners-list',
  imports: [
    CommonModule,
    MatIconModule,
    MatMenuModule,
    MatSlideToggleModule,
    NgxSkeletonLoaderModule,
    CustomBackButtonComponent,
    CustomButtonComponent,
    CustomEmptyStateComponent,
    FilterHeaderComponent,
  ],
  templateUrl: './banners-list.html',
  styleUrl: './banners-list.scss',
})
export class BannersList implements OnInit {
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly dataService = inject(DataService);

  readonly store = inject(BannerStore);

  readonly breadcrumb = ['Banner Management'];
  readonly statusFilter = signal<CampaignStatus | ''>('');
  readonly statusFilterOptions = BANNER_STATUS_FILTER_OPTIONS;

  /** What the last toggle switched the banner to, for the confirmation message. */
  private readonly lastToggleEnabled = signal(true);
  /** The switch that started the in-flight toggle, so it can be reverted on failure. */
  private pendingToggle: { banner: Banner; source: MatSlideToggle } | null = null;

  readonly skeletonTheme = {
    'border-radius': '10px',
    height: '150px',
    margin: '0',
    width: '100%',
  };

  readonly emptyState: EmptyStateModel = {
    title: 'It looks pretty empty here…',
    subtitle: 'There are no banners yet. They’d appear here.',
  };

  constructor() {
    effect(() => {
      if (!this.store.toggleSuccess()) {
        return;
      }
      // Submitting the request does not enable/disable the banner, so put the switch back.
      const pending = this.pendingToggle;

      if (pending) {
        pending.source.checked = pending.banner.enabled;
      }
      this.pendingToggle = null;
      this.dataService.sendData({ loading: false });
      this.store.resetSuccessState();
      this.openSuccessDialog(
        'Request sent for approval',
        `You have successfully sent a request to ${
          this.lastToggleEnabled() ? 'enable' : 'disable'
        } this banner. It’s awaiting approval.`,
      )
        .afterClosed()
        .subscribe(() => this.router.navigate(['/app/request-approvals/home/pending']));
    });

    effect(() => {
      if (!this.store.toggleError()) {
        return;
      }
      const pending = this.pendingToggle;

      if (pending) {
        pending.source.checked = pending.banner.enabled;
      }
      this.pendingToggle = null;
      this.dataService.sendData({ loading: false });
      this.store.resetSuccessState();
    });

    effect(() => {
      if (this.store.deleteSuccess()) {
        this.dataService.sendData({ loading: false });
        this.store.resetSuccessState();
        // The banner stays in the list until the delete request is approved and processed.
        this.openSuccessDialog(
          'Request sent',
          'You have successfully sent a request to delete this banner.',
        );
      }
    });
  }

  ngOnInit(): void {
    this.loadBanners();
  }

  private loadBanners() {
    this.store.getBanners({
      pageNumber: 0,
      pageSize: 50,
      campaignType: 'BANNER',
      campaignStatus: this.statusFilter(),
    });
  }

  retry() {
    this.loadBanners();
  }

  statusFilterChanged(value: string) {
    const status = value && value !== 'All' ? (value.toUpperCase() as CampaignStatus) : '';
    this.statusFilter.set(status);
    this.loadBanners();
  }

  goBack() {
    this.router.navigate(['/app/settings/home']);
  }

  createBanner() {
    this.router.navigate(['/app/settings/banners/create']);
  }

  viewBanner(banner: Banner) {
    this.router.navigate(['/app/settings/banners', banner.campaignId]);
  }

  editBanner(banner: Banner) {
    this.router.navigate(['/app/settings/banners', banner.campaignId, 'edit']);
  }

  toggleBanner(banner: Banner, event: MatSlideToggleChange) {
    if (this.store.toggling() || event.checked === banner.enabled) {
      event.source.checked = banner.enabled;
      return;
    }

    const enabled = event.checked;
    let confirmed = false;

    const dialogRef = this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: {
        ...getBannerStatusConfirmation(banner.enabled),
        callback: () => {
          confirmed = true;
          this.lastToggleEnabled.set(enabled);
          this.pendingToggle = { banner, source: event.source };
          this.dialog.closeAll();
          this.store.toggleBannerStatus({ id: banner.campaignId, enabled });
          this.dataService.sendData({ loading: true });
        },
      },
    });

    /** Cancelling leaves the banner as it was, so put the switch back. */
    dialogRef.afterClosed().subscribe(() => {
      if (!confirmed) {
        event.source.checked = banner.enabled;
      }
    });
  }

  deleteBanner(banner: Banner) {
    this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: {
        title: 'Delete Banner?',
        description:
          'You’re about to delete this banner. This is a permanent action and cannot be reversed.',
        cancelBtnText: 'No, cancel',
        confirmBtnText: 'Yes, delete banner',
        callback: () => {
          this.store.deleteBanner(banner.campaignId);
          this.dataService.sendData({ loading: true });
        },
      },
    });
  }

  openSuccessDialog(title: string, description: string) {
    return this.dialog.open(SuccessModal, {
      data: {
        title,
        description,
        icon: SNACKBAR_ICON.MESSAGE,
        btnText: 'Okay, got it',
        callback: () => this.dialog.closeAll(),
      },
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
    });
  }
}

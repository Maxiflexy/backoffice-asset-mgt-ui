import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { ConfirmationModal } from '../../../../shared/components/confirmation-modal/confirmation-modal';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { BannerTargetGroups } from '../components/target-groups/target-groups';
import { BannerStore } from '../../../../store/banner/banner.store';
import { DataService } from '../../../../shared/services/data.service';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import { Banner, getBannerStatusConfirmation } from '../../../../core/models/class/banner.model';
import moment from 'moment';
import { MomentDatePipe } from '../../../../shared/pipes/moment-date.pipe';

@Component({
  selector: 'app-banner-details',
  imports: [
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    CustomBackButtonComponent,
    CustomButtonComponent,
    CustomEmptyStateComponent,
    BannerTargetGroups,
    MomentDatePipe,
  ],
  templateUrl: './details.html',
  styleUrl: './details.scss',
})
export class BannerDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly dataService = inject(DataService);

  readonly store = inject(BannerStore);

  readonly bannerId = signal('');
  readonly breadcrumb = computed(() => ['Banner Management', this.banner()?.title || 'Banner']);

  readonly banner = computed(() => this.store.currentBanner());

  readonly recipients = computed(() => this.banner()?.userGroups ?? []);

  /** The action the in-flight toggle requested, for the confirmation message. */
  private pendingAction: 'enable' | 'disable' | null = null;

  readonly skeletonTheme = { height: '18px', 'border-radius': '4px', margin: '0' };

  readonly notFoundState: EmptyStateModel = {
    title: 'Banner not found',
    subtitle: 'This banner may have been deleted. Go back to see all banners.',
  };

  constructor() {
    effect(() => {
      if (!this.store.toggleSuccess()) {
        return;
      }
      const action = this.pendingAction ?? 'update';

      this.pendingAction = null;
      this.dataService.sendData({ loading: false });
      this.store.resetSuccessState();
      this.openSuccessDialog(
        'Request sent for approval',
        `You have successfully sent a request to ${action} this banner. It’s awaiting approval.`,
      )
        .afterClosed()
        .subscribe(() => this.router.navigate(['/app/request-approvals/home/pending']));
    });

    effect(() => {
      if (!this.store.toggleError()) {
        return;
      }
      this.pendingAction = null;
      this.dataService.sendData({ loading: false });
      this.store.resetSuccessState();
    });

    effect(() => {
      if (!this.store.deleteSuccess()) {
        return;
      }
      this.dataService.sendData({ loading: false });
      this.store.resetSuccessState();
      this.openSuccessDialog(
        'Request sent',
        'You have successfully sent a request to delete this banner.',
      )
        .afterClosed()
        .subscribe(() => this.goBack());
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) {
        this.goBack();
        return;
      }
      this.bannerId.set(id);
      this.store.getBannerById(id);
    });
  }

  /** Banners created before mobile images existed reuse the web image. */
  hasSeparateMobileImage(banner: Banner): boolean {
    return !!banner.mobileImageUrl && banner.mobileImageUrl !== banner.webImageUrl;
  }

  toggleStatus() {
    const banner = this.banner();
    if (!banner) {
      return;
    }
    const action = banner.enabled ? 'disable' : 'enable';

    this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: {
        ...getBannerStatusConfirmation(banner.enabled),
        callback: () => {
          this.pendingAction = action;
          this.dialog.closeAll();
          this.store.toggleBannerStatus({ id: banner.campaignId, enabled: !banner.enabled });
          this.dataService.sendData({ loading: true });
        },
      },
    });
  }

  editBanner() {
    this.router.navigate(['/app/settings/banners', this.bannerId(), 'edit']);
  }

  deleteBanner() {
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
          this.store.deleteBanner(this.bannerId());
          this.dataService.sendData({ loading: true });
        },
      },
    });
  }

  goBack() {
    this.router.navigate(['/app/settings/banners']);
  }

  private openSuccessDialog(title: string, description: string) {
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

import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { finalize, Subject, takeUntil } from 'rxjs';
import { FilterHeaderComponent } from '../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../shared/components/custom-table/custom-table';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../shared/components/custom-empty-state/custom-empty-state.component';
import { PaginationComponent } from '../../shared/ui-elements/pagination/pagination.component';
import { BaseTableComponent } from '../../shared/ui-elements/base-table/base-table-component';
import { MomentDatePipe } from '../../shared/pipes/moment-date.pipe';
import { ReferralService } from '../../shared/services/referral.service';
import { DataService } from '../../shared/services/data.service';
import { SnackBarService } from '../../shared/services/snackbar.service';
import { DownloadHelper } from '../../core/helpers/file-download-helper';
import { StringHelper } from '../../core/helpers/strings-helper';
import { SNACKBAR_CLASSE } from '../../core/constants/snackbar.constant';
import { ReferralRequest, ReferralResponse } from '../../core/models/class/referral.model';
import { ReferralDetails } from './components/referral-details/referral-details';

@Component({
  selector: 'app-referrals',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    CustomEmptyStateComponent,
    PaginationComponent,
    MomentDatePipe,
  ],
  templateUrl: './referrals.html',
  styleUrl: './referrals.scss',
})
export class Referrals extends BaseTableComponent<ReferralResponse> implements OnInit, OnDestroy {
  selectOptions = {
    title: 'Limit Scope',
    options: [
      {
        title: 'Referred Purchase',
        formTitle: 'purchased',
        options: ['Yes', 'No'],
      },
    ],
  };

  private readonly dialog = inject(MatDialog);
  private readonly referralService = inject(ReferralService);
  private readonly dataService = inject(DataService);
  private readonly snackbar = inject(SnackBarService);
  private readonly unsubscribe$ = new Subject<void>();

  tableRequest: ReferralRequest = new ReferralRequest();
  emptyState: EmptyStateModel = new EmptyStateModel({
    title: 'It looks pretty empty here...',
    subtitle: "There are no referrals yet. They'd appear here.",
  });

  ngOnInit(): void {
    this.loadAllData();
  }

  loadAllData() {
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.referralService.getReferrals(this.tableRequest);
    };
    this.loadData();
  }

  viewDetails(referral: ReferralResponse) {
    this.dialog.open(ReferralDetails, {
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      data: { referral },
    });
  }

  getTableDataByFilters(param: any) {
    if (param?.purchased === 'Yes') {
      this.tableRequest.purchased = true;
    } else if (param?.purchased === 'No') {
      this.tableRequest.purchased = false;
    } else {
      this.tableRequest.purchased = undefined;
    }
    this.page = 0;
    this.loadData();
  }

  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm || undefined;
    this.page = 0;
    this.loadData();
  }

  handleFileSelect() {
    if (this.dataService.exporting()) {
      return;
    }
    this.dataService.setExporting(true);

    this.referralService
      .exportReferrals(StringHelper.removeEmptyProperties(this.tableRequest))
      .pipe(
        takeUntil(this.unsubscribe$),
        finalize(() => this.dataService.setExporting(false)),
      )
      .subscribe({
        next: (res) => {
          DownloadHelper.saveBlobResponse(res);
          this.snackbar.openSnackBar('Referrals export successful', SNACKBAR_CLASSE.SUCCESS);
        },
        error: () => {
          this.snackbar.openSnackBar('Export failed.', SNACKBAR_CLASSE.ERROR);
        },
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}

import { Component, effect, inject, OnDestroy, OnInit } from '@angular/core';
import { FilterHeaderComponent } from '../../../../shared/components/filter-header/filter-header';
import { CustomTableComponent } from '../../../../shared/components/custom-table/custom-table';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { BaseTableComponent } from '../../../../shared/ui-elements/base-table/base-table-component';
import { PagedRequest } from '../../../../core/api/paged-request';
import { UserService } from '../../../../shared/services/user.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import {
  BackOfficeUser,
  USER_INVITE_STATUS_FILTER_OPTIONS,
  USER_STATUS_FILTER_OPTIONS,
  UserRequest,
} from '../../../../core/models/class/User-and-role.model';
import { MomentDatePipe } from '../../../../shared/pipes/moment-date.pipe';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { PaginationComponent } from '../../../../shared/ui-elements/pagination/pagination.component';
import { MatMenuModule } from '@angular/material/menu';
import { UserStore } from '../../../../store/user/user.store';
import { DataService } from '../../../../shared/services/data.service';
import { ConfirmationModal } from '../../../../shared/components/confirmation-modal/confirmation-modal';
import { MatDialog } from '@angular/material/dialog';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { StringHelper } from '../../../../core/helpers/strings-helper';
import { FeatureDisplayDirective } from '../../../../shared/directives/feature-display.directive';
import { PERMISSIONS } from '../../../../core/constants/permissions.constant';
import { SnackBarService } from '../../../../shared/services/snackbar.service';
import { finalize, Subject, takeUntil } from 'rxjs';
import { DownloadHelper } from '../../../../core/helpers/file-download-helper';
import { SNACKBAR_CLASSE } from '../../../../core/constants/snackbar.constant';

@Component({
  selector: 'app-users',
  imports: [
    FilterHeaderComponent,
    CustomTableComponent,
    CommonModule,
    MatIconModule,
    NgxSkeletonLoaderModule,
    MomentDatePipe,
    CustomEmptyStateComponent,
    PaginationComponent,
    MatMenuModule,
    FeatureDisplayDirective,
  ],
  templateUrl: './users.html',
  styleUrl: './users.scss',
})
export class Users extends BaseTableComponent<BackOfficeUser> implements OnInit, OnDestroy {
  selectOptions = {
    title: 'Limit Scope',
    options: [
      {
        title: 'Status',
        formTitle: 'status',
        options: USER_STATUS_FILTER_OPTIONS,
      },
      {
        title: 'Invite Status',
        formTitle: 'inviteStatus',
        options: USER_INVITE_STATUS_FILTER_OPTIONS,
      },
    ],
  };
  filterRequest = false;
  filterOption: any = {};
  searchData: any;

  tableRequest!: UserRequest;

  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly dialog = inject(MatDialog);
  private readonly dataService = inject(DataService);
  private readonly snackbar = inject(SnackBarService);

  private readonly unsubscribe$ = new Subject<void>();

  userStore = inject(UserStore);
  readonly permissions = PERMISSIONS;

  emptyState!: EmptyStateModel;

  constructor() {
    super();
    this.tableRequest = new UserRequest();

    effect(() => {
      if (this.userStore.toggleSuccess()) {
        this.openSuccessDialog(
          'Request sent for approval',
          `You have successfully initiated status toggle for this user, waiting approval.`,
        );
        this.dataService.sendData({ loading: false });
        this.userStore.reset();
      }
    });

    effect(() => {
      if (this.userStore.deleteSuccess()) {
        this.openSuccessDialog(
          'Request sent for approval',
          `You have successfully sent a request to delete this user. It’s awaiting approval.`,
        );
        this.dataService.sendData({ loading: false });
        this.userStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.getAllData();
  }

  getAllData() {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: any, pageSize: any) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.userService.getBackOfficeUser(
        StringHelper.removeEmptyProperties(this.tableRequest),
      );
    };

    this.loadData();
  }

  setEmptyStateData() {
    this.emptyState = {
      title: 'It looks pretty empty here... ',
      subtitle: 'There are no users yet. They’d appear here.',
    };
  }

  viewUserDetails(id: string) {
    this.router.navigate(['/app/users-and-roles/user-details'], { queryParams: { id } });
  }

  getTableDataByFilters(param: any) {
    this.tableRequest.status = param.status;
    this.tableRequest.inviteStatus = param.inviteStatus;
    this.page = 0;
    this.loadData();
  }

  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm;
    this.page = 0;
    this.loadData();
  }

  toggleUser(user: BackOfficeUser): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: {
        title: `${user.isActive ? 'Disable' : 'Enable'} User?`,
        description: `You’re about to ${user.isActive ? 'disable' : 'enable'} this back office user.`,
        cancelBtnText: 'No, Cancel',
        confirmBtnText: `Yes, ${user.isActive ? 'disable' : 'enable'} user`,
        callback: () => {
          this.userStore.toggleBackOfficeUserStatus({
            id: user.id,
            isActive: !user.isActive,
          });
          this.dataService.sendData({ loading: true });
        },
      },
    });
  }

  deleteUser(user: BackOfficeUser): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: {
        title: 'Delete User?',
        description:
          'You’re about to delete this back office user. This is a permanent action and cannot be reversed.',
        cancelBtnText: 'No, Cancel',
        confirmBtnText: 'Yes, delete user',
        callback: () => {
          this.userStore.deleteBackOfficeUser(user.id);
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

  handleFileSelect() {
    if (this.dataService.exporting()) {
      return;
    }
    this.dataService.setExporting(true);

    this.userService
      .exportUser(StringHelper.removeEmptyProperties(this.tableRequest))
      .pipe(
        takeUntil(this.unsubscribe$),
        finalize(() => {
          this.dataService.setExporting(false);
        }),
      )
      .subscribe({
        next: (res) => {
          DownloadHelper.saveBlobResponse(res);
          this.snackbar.openSnackBar('Users export successful', SNACKBAR_CLASSE.SUCCESS);
        },

        error: () => {
          this.snackbar.openSnackBar(`Export failed.`, SNACKBAR_CLASSE.ERROR);
        },
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}

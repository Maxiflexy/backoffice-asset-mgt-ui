import { Component, effect, inject, OnInit } from '@angular/core';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { AvatarModule } from 'ngx-avatars';
import { EditUserDetails } from '../components/edit-user-details/edit-user-details';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationModal } from '../../../shared/components/confirmation-modal/confirmation-modal';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { ActivatedRoute, Router } from '@angular/router';
import { UserStore } from '../../../store/user/user.store';
import { MomentDatePipe } from '../../../shared/pipes/moment-date.pipe';
import { BackOfficeUser } from '../../../core/models/class/User-and-role.model';
import { DataService } from '../../../shared/services/data.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { SNACKBAR_ICON } from '../../../core/constants/snackbar.constant';
import { PERMISSIONS } from '../../../core/constants/permissions.constant';
import { FeatureDisplayDirective } from '../../../shared/directives/feature-display.directive';

@Component({
  selector: 'app-user-details',
  imports: [
    CustomBackButtonComponent,
    CustomButtonComponent,
    AvatarModule,
    MomentDatePipe,
    NgxSkeletonLoaderModule,
    FeatureDisplayDirective,
  ],
  templateUrl: './user-details.html',
  styleUrl: './user-details.scss',
})
export class UserDetails implements OnInit {
  private readonly dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dataService = inject(DataService);
  userStore = inject(UserStore);
  readonly permissions = PERMISSIONS;

  userDetails!: BackOfficeUser;
  backButtonItem = ['Users'];

  constructor() {
    effect(() => {
      if (this.userStore.success()) {
        const user = this.userStore.response();
        this.userDetails = user?.data;
        this.backButtonItem = [
          'Users',
          `${this.userDetails.firstName} ${this.userDetails.lastName}`,
        ];
        this.userStore.reset();
      }
    });

    effect(() => {
      if (this.userStore.toggleSuccess()) {
        this.openSuccessDialog(
          'Request sent for approval',
          `You have successfully sent a request to change this user’s status. It’s awaiting approval.`,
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
    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.userStore.getBackOfficeUserById(id);
      } else {
        this.goBack();
      }
    });
  }

  goBack() {
    this.router.navigate(['/app/users-and-roles']);
  }

  editUser(): void {
    this.dialog.open(EditUserDetails, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      data: {
        userDetails: this.userDetails,
      },
    });
  }

  toggleUser(): void {
    this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: {
        title: `${this.userDetails.isActive ? 'Disable' : 'Enable'} User?`,
        description: `You’re about to ${this.userDetails.isActive ? 'disable' : 'enable'} this back office user.`,
        cancelBtnText: 'No, Cancel',
        confirmBtnText: `Yes, ${this.userDetails.isActive ? 'disable' : 'enable'} user`,
        callback: () => {
          this.userStore.toggleBackOfficeUserStatus({
            id: this.userDetails.id,
            isActive: !this.userDetails.isActive,
          });
          this.dataService.sendData({ loading: true });
        },
      },
    });
  }

  deleteUser(): void {
    this.dialog.open(ConfirmationModal, {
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
          this.userStore.deleteBackOfficeUser(this.userDetails.id);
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
        icon: SNACKBAR_ICON.CHECK,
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
}

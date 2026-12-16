import { Component, effect, inject } from '@angular/core';
import { CustomBackButtonComponent } from '../../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { AvatarModule } from 'ngx-avatars';
import { PermissionsComponent } from '../../components/permissions/permissions';
import { MatIcon } from '@angular/material/icon';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import { MatDialog } from '@angular/material/dialog';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { ConfirmationModal } from '../../../../shared/components/confirmation-modal/confirmation-modal';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BackOfficeRoleDetails,
  IBackOfficeInviteRequest,
} from '../../../../core/models/class/User-and-role.model';
import { RoleStore } from '../../../../store/role/role.store';
import { DataService } from '../../../../shared/services/data.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import { UserStore } from '../../../../store/user/user.store';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BaseFormComponent } from '../../../../shared/components/base-form/base-form';

@Component({
  selector: 'app-view',
  imports: [
    CustomBackButtonComponent,
    CustomButtonComponent,
    AvatarModule,
    PermissionsComponent,
    MatIcon,
    CustomInputComponent,
    NgxSkeletonLoaderModule,
    ReactiveFormsModule,
  ],
  templateUrl: './view.html',
  styleUrl: './view.scss',
})
export class View extends BaseFormComponent {
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly dataService = inject(DataService);
  public readonly userStore = inject(UserStore);
  private readonly fb = inject(FormBuilder);

  roleStore = inject(RoleStore);

  roleDetails!: BackOfficeRoleDetails;

  constructor() {
    super();
    this.initiateForm();
    effect(() => {
      if (this.roleStore.success()) {
        const role = this.roleStore.response();
        this.roleDetails = role?.data;
        this.roleStore.reset();
      }
    });

    effect(() => {
      if (this.roleStore.toggleSuccess()) {
        this.openSuccessDialog(
          'Request sent for approval',
          `You have successfully sent a request to change this role’s status. It’s awaiting approval.`,
        );
        this.dataService.sendData({ loading: false });
        this.roleStore.reset();
      }
    });

    effect(() => {
      if (this.roleStore.deleteSuccess()) {
        this.openSuccessDialog(
          'Request sent for approval',
          `You have successfully sent a request to delete this role. It’s awaiting approval.`,
        );
        this.dataService.sendData({ loading: false });
        this.roleStore.reset();
      }
    });

    effect(() => {
      if (this.userStore.success()) {
        this.openSuccessDialog(
          'Invite sent for approval',
          `You have successfully sent an invite and it’s awaiting approval.`,
        );
        this.userStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.roleStore.getBackOfficeRoleById(id);
      } else {
        this.goBack();
      }
    });
  }

  initiateForm() {
    this.form = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
    });
  }

  goBack() {
    this.router.navigate(['/app/users-and-roles/home/roles']);
  }

  deleteRole(): void {
    const userCount = this.roleDetails?.users?.length || 0;
    if (userCount > 0) {
      // The API accepts the request, but deleting a role that still has
      // users would orphan them - block it here with a clear explanation.
      this.dialog.open(SuccessModal, {
        data: {
          title: 'Role can’t be deleted',
          description: `This role is assigned to ${userCount} ${userCount === 1 ? 'user' : 'users'}. Reassign them to another role before deleting it.`,
          icon: SNACKBAR_ICON.LOCK,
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
      return;
    }
    this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: {
        title: 'Delete Role?',
        description:
          'You’re about to delete this back office role. This is a permanent action and cannot be reversed.',
        cancelBtnText: 'No, cancel',
        confirmBtnText: 'Yes, delete role',
        callback: () => {
          this.roleStore.deleteBackOfficeRole(this.roleDetails.id);
          this.dataService.sendData({ loading: true });
        },
      },
    });
  }

  toggleRole(): void {
    this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: {
        title: `${this.roleDetails.isEnabled ? 'Disable' : 'Enable'} Role?`,
        description: `You’re about to ${this.roleDetails.isEnabled ? 'disable' : 'enable'} this back office role.`,
        cancelBtnText: 'No, cancel',
        confirmBtnText: `Yes, ${this.roleDetails.isEnabled ? 'disable' : 'enable'} role`,
        callback: () => {
          this.roleStore.toggleBackOfficeRoleStatus({
            id: this.roleDetails.id,
            enable: !this.roleDetails.isEnabled,
          });
          this.dataService.sendData({ loading: true });
        },
      },
    });
  }

  sendInvite() {
    const request: IBackOfficeInviteRequest = {
      firstName: this.form.value.firstName,
      lastName: this.form.value.lastName,
      email: this.form.value.email,
      roleId: this.roleDetails.id,
      userType: 'LOCAL',
    };
    this.userStore.inviteBackOfficeUser(request);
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

  editRole() {
    this.router.navigate(['/app/users-and-roles/role-details/edit'], {
      queryParams: {
        id: this.roleDetails.id,
      },
    });
  }
}

import { SNACKBAR_ICON } from '../../../../core/constants/snackbar.constant';
import { Component, effect, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { Router } from '@angular/router';
import { EmptyStateModel } from '../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { Subject } from 'rxjs';
import { BackOfficeUserRole } from '../../../../core/models/class/User-and-role.model';
import { RoleStore } from '../../../../store/role/role.store';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { MatDialog } from '@angular/material/dialog';
import { DataService } from '../../../../shared/services/data.service';
import { ConfirmationModal } from '../../../../shared/components/confirmation-modal/confirmation-modal';
import { SuccessModal } from '../../../../shared/components/success-modal/success-modal';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PERMISSIONS } from '../../../../core/constants/permissions.constant';
import { FeatureDisplayDirective } from '../../../../shared/directives/feature-display.directive';

@Component({
  selector: 'app-roles',
  imports: [
    MatIconModule,
    CustomButtonComponent,
    NgxSkeletonLoaderModule,
    MatMenuModule,
    MatTooltipModule,
    FeatureDisplayDirective,
  ],
  templateUrl: './roles.html',
  styleUrl: './roles.scss',
})
export class Roles implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  public readonly roleStore = inject(RoleStore);
  private readonly dialog = inject(MatDialog);
  private readonly dataService = inject(DataService);
  readonly permissions = PERMISSIONS;

  emptyState!: EmptyStateModel;
  destroy$ = new Subject<void>();

  roles = signal<BackOfficeUserRole[]>([]);

  constructor() {
    effect(() => {
      if (this.roleStore.success()) {
        this.roles.set(this.roleStore.response() || []);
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
  }

  ngOnInit(): void {
    this.getAllData();
  }

  getAllData() {
    this.setEmptyStateData();
    this.roleStore.getBackOfficeRoles();
  }

  setEmptyStateData() {
    this.emptyState = {
      title: 'It looks pretty empty here... ',
      subtitle: 'There are no roles yet. They’d appear here.',
    };
  }

  viewRoleDetails(data: any) {
    this.router.navigate(['/app/users-and-roles/role-details/view'], {
      queryParams: {
        id: data.id,
      },
    });
  }

  deleteRole(roleDetails: BackOfficeUserRole): void {
    const userCount = roleDetails.userCount || 0;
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
    const dialogRef = this.dialog.open(ConfirmationModal, {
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
          this.roleStore.deleteBackOfficeRole(roleDetails.id);
          this.dataService.sendData({ loading: true });
        },
      },
    });
  }

  toggleRole(roleDetails: BackOfficeUserRole): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: {
        title: `${roleDetails.isEnabled ? 'Disable' : 'Enable'} Role?`,
        description: `You’re about to ${roleDetails.isEnabled ? 'disable' : 'enable'} this back office role.`,
        cancelBtnText: 'No, cancel',
        confirmBtnText: `Yes, ${roleDetails.isEnabled ? 'disable' : 'enable'} role`,
        callback: () => {
          this.roleStore.toggleBackOfficeRoleStatus({
            id: roleDetails.id,
            enable: !roleDetails.isEnabled,
          });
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
      width: '342px',
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

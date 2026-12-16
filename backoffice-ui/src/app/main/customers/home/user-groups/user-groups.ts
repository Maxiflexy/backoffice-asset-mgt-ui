import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { CustomerStore } from '../../../../store/customer/customer.store';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { UserGroup } from '../../../../core/models/class/customer.model';
import { CommonModule } from '@angular/common';
import { PERMISSIONS } from '../../../../core/constants/permissions.constant';
import { FeatureDisplayDirective } from '../../../../shared/directives/feature-display.directive';

@Component({
  selector: 'app-user-groups',
  imports: [
    MatIconModule,
    CustomButtonComponent,
    NgxSkeletonLoaderModule,
    CommonModule,
    FeatureDisplayDirective,
  ],
  templateUrl: './user-groups.html',
  styleUrl: './user-groups.scss',
})
export class UserGroups implements OnInit {
  private readonly router = inject(Router);
  readonly customerStore = inject(CustomerStore);
  readonly permissions = PERMISSIONS;

  userGroups = signal<UserGroup[]>([]);

  constructor() {
    effect(() => {
      if (this.customerStore.success()) {
        this.userGroups.set(this.customerStore.response()?.content || []);
        this.customerStore.reset();
      }
    });
  }

  ngOnInit() {
    this.customerStore.getCustomerUserGroups({ pageNumber: 0, pageSize: 20 });
  }

  viewGroupDetails(id: string) {
    this.router.navigate(['/app/customers/user-group-details'], {
      queryParams: {
        id,
      },
    });
  }

  addCustomer(group: UserGroup) {
    this.router.navigate(['/app/customers/user-group-details/assign-customer'], {
      queryParams: {
        id: group?.id,
        name: group.name,
      },
    });
  }
}

import { Component, effect, inject, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { CustomBackButtonComponent } from '../../../shared/components/custom-back-button/custom-back-button';
import { CustomButtonComponent } from '../../../shared/components/custom-button/custom-button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { DeclineARequest } from '../components/decline-a-request/decline-a-request';
import { SuccessModal } from '../../../shared/components/success-modal/success-modal';
import { CommonModule } from '@angular/common';
import { RequestApprovalStore } from '../../../store/request-approval/request-approval.store';
import { ActivatedRoute, Router } from '@angular/router';
import {
  RequestApprovalResponse,
  RequestStatus,
} from '../../../core/models/class/request-approval.model';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RemoveUnderscorePipe } from '../../../shared/pipes/remove-underscore.pipe';
import { StringHelper } from '../../../core/helpers/strings-helper';
import { FeatureDisplayDirective } from '../../../shared/directives/feature-display.directive';
import { PERMISSIONS } from '../../../core/constants/permissions.constant';
import { RoleService } from '../../../shared/services/role.service';
import { FAQService } from '../../../shared/services/faq.service';
import { UserService } from '../../../shared/services/user.service';
import { ProductService } from '../../../shared/services/product.service';
import { ProductCategoryService } from '../../../shared/services/product-category.service';
import {
  ApprovalDataEntry,
  ApprovalLookups,
  buildApprovalEntries,
  parseApprovalData,
} from './approval-data.helper';

@Component({
  selector: 'app-approval-details',
  imports: [
    CustomBackButtonComponent,
    CustomButtonComponent,
    MatIconModule,
    CommonModule,
    NgxSkeletonLoaderModule,
    MatTooltipModule,
    RemoveUnderscorePipe,
    FeatureDisplayDirective,
  ],
  templateUrl: './approval-details.html',
  styleUrl: './approval-details.scss',
})
export class ApprovalDetails {
  private readonly dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  requestApprovalStore = inject(RequestApprovalStore);

  permissions = PERMISSIONS;

  private readonly roleService = inject(RoleService);
  private readonly faqService = inject(FAQService);
  private readonly userService = inject(UserService);
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(ProductCategoryService);

  requestDetails!: RequestApprovalResponse;
  RequestStatus = RequestStatus;

  /** Parsed dataToUpdate (null for delete requests, which only carry an id). */
  private dataToUpdate: Record<string, any> | null = null;
  private lookups: ApprovalLookups = {};

  entries = signal<ApprovalDataEntry[]>([]);
  /** Set for delete_* requests - the id of the record that will be removed. */
  deleteTargetId = signal<string | null>(null);
  loadingTarget = signal(false);

  constructor() {
    effect(() => {
      if (this.requestApprovalStore.success()) {
        const data = this.requestApprovalStore.response();
        this.requestDetails = data;
        this.loadData(data);
        this.requestApprovalStore.reset();
      }
    });

    effect(() => {
      if (this.requestApprovalStore.approvingSuccess()) {
        this.dialog.closeAll();
        this.openSuccessDialog();
        this.router.navigate(['/app/request-approvals/home/approved']);
        this.requestApprovalStore.reset();
      }
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.requestApprovalStore.getApprovalRequestById(id);
      } else {
        this.goBack();
      }
    });
  }

  formatLabel(key: any) {
    return StringHelper.formatLabel(key);
  }

  isDeleteRequest(): boolean {
    return /^delete_/i.test(this.requestDetails?.approvalRequestType || '');
  }

  /** delete_faq -> "Delete Faq"; used as a readable request type. */
  requestTypeLabel(): string {
    return StringHelper.toTitleCase(
      (this.requestDetails?.approvalRequestType || '').replace(/_/g, ' ').toLowerCase(),
    );
  }

  private loadData(request: RequestApprovalResponse) {
    const { data, targetId } = parseApprovalData(request?.dataToUpdate);
    this.dataToUpdate = data;
    this.deleteTargetId.set(targetId);
    this.lookups = {};
    this.render();

    if (targetId) {
      this.loadDeleteTarget(request.approvalRequestType, targetId);
      return;
    }

    // Product payloads carry core-banking ids (periods, GL accounts, category) -
    // resolve them to names once the lookups arrive.
    if (data && /product/i.test(request.approvalRequestType)) {
      this.productService.ensureTemplate().subscribe({
        next: (template) => {
          this.lookups.template = template;
          this.render();
        },
        error: () => {},
      });
    }
    if (data?.['productCategoryId'] || data?.['productIds']) {
      this.categoryService.getCategories({ paginated: false }).subscribe({
        next: (res: any) => {
          const list = Array.isArray(res?.data) ? res.data : res?.data?.content || [];
          this.lookups.categories = new Map(list.map((c: any) => [c.id, c.displayName]));
          this.render();
        },
        error: () => {},
      });
    }
  }

  private render() {
    if (this.dataToUpdate) {
      this.entries.set(buildApprovalEntries(this.dataToUpdate, this.lookups));
    } else if (this.deleteTargetId()) {
      this.entries.set([{ key: 'id', label: 'Record ID', value: this.deleteTargetId()! }]);
    } else {
      this.entries.set([]);
    }
  }

  /** Fetches the record a delete request targets so the approver can see it. */
  private loadDeleteTarget(type: string, id: string) {
    const fetchers: Record<string, () => Observable<any>> = {
      delete_role: () => this.roleService.getBackOfficeRoleById(id),
      delete_faq: () => this.faqService.getFaqById(id),
      delete_backoffice_user: () => this.userService.getBackOfficeUserById(id),
    };
    const fetcher = fetchers[(type || '').toLowerCase()];
    if (!fetcher) {
      return;
    }
    this.loadingTarget.set(true);
    fetcher().subscribe({
      next: (res: any) => {
        this.loadingTarget.set(false);
        const record = res?.data;
        if (record && typeof record === 'object') {
          const { id: _id, ...rest } = record;
          this.entries.set([
            { key: 'id', label: 'Record ID', value: id },
            ...buildApprovalEntries(rest, this.lookups),
          ]);
        }
      },
      // The record may already be gone (e.g. request approved) - keep the id row.
      error: () => this.loadingTarget.set(false),
    });
  }

  goBack() {
    this.router.navigate(['/app/request-approvals']);
  }

  approve() {
    this.requestApprovalStore.approveApprovalRequest(this.requestDetails.id);
  }

  decline() {
    this.openDeclineDialog();
  }

  openDeclineDialog() {
    this.dialog.open(DeclineARequest, {
      disableClose: true,
      backdropClass: 'backdropBackground',
      closeOnNavigation: true,
      maxWidth: '342px',
      data: {
        id: this.requestDetails.id,
      },
    });
  }

  openSuccessDialog() {
    this.dialog.open(SuccessModal, {
      data: {
        title: 'Request approved',
        description: `You have successfully approved a request.`,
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
}

import { Component, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CustomTabs } from '../../../../shared/components/custom-tabs/custom-tabs';
import { CustomTab } from '../../../../shared/components/custom-tabs/custom-tab/custom-tab';
import { FilterHeaderComponent } from '../../../../shared/components/filter-header/filter-header';
import { KycStatusTable } from './components/kyc-status-table/kyc-status-table';
import {
  CUSTOMER_KYC_STATUS_FILTER_OPTIONS,
  KYC_STEP_LEGEND,
} from '../../../../core/models/class/customer-kyc.model';

@Component({
  selector: 'app-kyc-verification',
  imports: [MatIconModule, CustomTabs, CustomTab, FilterHeaderComponent, KycStatusTable],
  templateUrl: './kyc-verification.html',
  styleUrl: './kyc-verification.scss',
})
export class KycVerification {
  // The checkpoints the customer-kyc record tracks completion for, in the
  // order the API returns them - each with its own legend color, matched
  // against a row's raw `nextKycStep` via kycStepColor().
  readonly checkpoints = KYC_STEP_LEGEND;

  // The `status` query param's enum values weren't given except for
  // MANDATORY_APPROVED (confirmed) - the rest are a guess pending confirmation.
  readonly notStartedStatus = 'NOT_STARTED';
  readonly inProgressStatus = 'IN_PROGRESS';
  readonly pendingStatus = 'PENDING_APPROVAL';
  readonly approvedStatus = 'COMPLETED';
  readonly rejectedStatus = 'REJECTED';

  // Shared across all 3 tabs - lifted up here (instead of living inside
  // each KycStatusTable) so search/filter/export can sit on the same row
  // as the Pending/Approved/Declined tab buttons.
  searchTerm = signal('');

  selectOptions = {
    title: 'Limit Scope',
    options: [
      {
        title: 'Status',
        formTitle: 'status',
        options: CUSTOMER_KYC_STATUS_FILTER_OPTIONS,
      },
    ],
  };

  handleFilterByName(searchTerm: string) {
    this.searchTerm.set(searchTerm || '');
  }

  getFilters(param: any) {}
  handleFileSelect(param: any) {}
}

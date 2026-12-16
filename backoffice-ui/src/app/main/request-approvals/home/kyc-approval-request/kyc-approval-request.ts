import { Component } from '@angular/core';
import { PendingKycRequest } from './components/pending-kyc-request/pending-kyc-request';
import { DeclinedKycRequest } from './components/declined-kyc-request/declined-kyc-request';
import { ApprovedKycRequest } from './components/approved-kyc-request/approved-kyc-request';
import { CustomTabs } from '../../../../shared/components/custom-tabs/custom-tabs';
import { CustomTab } from '../../../../shared/components/custom-tabs/custom-tab/custom-tab';

@Component({
  selector: 'app-kyc-approval-request',
  imports: [PendingKycRequest, DeclinedKycRequest, ApprovedKycRequest, CustomTabs, CustomTab],
  templateUrl: './kyc-approval-request.html',
  styleUrl: './kyc-approval-request.scss',
})
export class KycApprovalRequest {}

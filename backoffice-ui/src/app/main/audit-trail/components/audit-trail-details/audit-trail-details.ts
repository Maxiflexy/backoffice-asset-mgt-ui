import { Component, inject } from '@angular/core';
import { CustomModalComponent } from '../../../../shared/components/custom-modal/custom-modal';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { MAT_DIALOG_DATA, MatDialogClose } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { AuditTrial } from '../../../../core/models/class/audit-trial.model';
import { MomentDatePipe } from '../../../../shared/pipes/moment-date.pipe';
import { StringHelper } from '../../../../core/helpers/strings-helper';
import { AuditTrailHelper, ParsedAuditState } from '../../../../core/helpers/audit-trail-helper';
import { RemoveUnderscorePipe } from '../../../../shared/pipes/remove-underscore.pipe';
@Component({
  selector: 'app-audit-trail-details',
  imports: [
    CustomModalComponent,
    CustomButtonComponent,
    MatDialogClose,
    CommonModule,
    MomentDatePipe,
    RemoveUnderscorePipe,
  ],
  templateUrl: './audit-trail-details.html',
  styleUrl: './audit-trail-details.scss',
})
export class AuditTrailDetails {
  audit: AuditTrial;
  parsedInitialState: ParsedAuditState;
  parsedFinalState: ParsedAuditState;

  private readonly dialogData = inject<{ audit: AuditTrial }>(MAT_DIALOG_DATA);

  constructor() {
    this.audit = this.dialogData.audit;
    this.parsedInitialState = AuditTrailHelper.parseState(this.audit?.initialState);
    this.parsedFinalState = AuditTrailHelper.parseState(this.audit?.finalState);
  }

  formatLabel(key: any): string {
    return StringHelper.formatLabel(String(key));
  }

  isObject(val: any): boolean {
    return AuditTrailHelper.isObject(val);
  }

  isArray(val: any): boolean {
    return AuditTrailHelper.isArray(val);
  }

  formatValue(val: any): string {
    return AuditTrailHelper.formatValue(val);
  }

  formatJson(val: any): string {
    return AuditTrailHelper.formatJson(val);
  }
}

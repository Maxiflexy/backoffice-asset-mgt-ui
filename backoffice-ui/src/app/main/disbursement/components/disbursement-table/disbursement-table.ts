import {
  Component,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { BaseTableComponent } from '../../../../shared/ui-elements/base-table/base-table-component';
import { PagedRequest } from '../../../../core/api/paged-request';
import { MatDialog } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { CustomTableComponent } from '../../../../shared/components/custom-table/custom-table';
import { NgxSkeletonLoaderComponent } from 'ngx-skeleton-loader';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MomentDatePipe } from '../../../../shared/pipes/moment-date.pipe';
import { PaginationComponent } from '../../../../shared/ui-elements/pagination/pagination.component';
import { MatMenuModule } from '@angular/material/menu';
import { DisbursementService } from '../../../../shared/services/disbursement.service';
import { DisbursementResponse } from '../../../../core/models/class/disbursement.model';
import { DisbursementDetails } from '../disbursement-details/disbursement-details';

@Component({
  selector: 'app-disbursement-table',
  imports: [
    CustomTableComponent,
    NgxSkeletonLoaderComponent,
    MatIconModule,
    CommonModule,
    MomentDatePipe,
    CustomEmptyStateComponent,
    PaginationComponent,
    MatMenuModule,
  ],
  templateUrl: './disbursement-table.html',
  styleUrl: './disbursement-table.scss',
})
export class DisbursementTable
  extends BaseTableComponent<DisbursementResponse>
  implements OnInit, OnChanges, OnDestroy
{
  @Input({ required: true }) status!: string;
  @Input() searchTerm = '';

  tableRequest: PagedRequest & { disbursementRequestStatus?: string; searchTerm?: string } =
    new PagedRequest();

  private readonly dialog = inject(MatDialog);
  private readonly disbursementService = inject(DisbursementService);
  private readonly cancelPendingRequest$ = new Subject<void>();
  private initialized = false;

  emptyState!: EmptyStateModel;

  ngOnInit(): void {
    this.getAllData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['searchTerm'] && !changes['searchTerm'].isFirstChange() && this.initialized) {
      this.tableRequest.searchTerm = this.searchTerm;
      this.page = 0;
      this.loadData();
    }
  }

  getAllData() {
    this.setEmptyStateData();
    this.loadDataCallBack = (page: any, pageSize: any) => {
      // Abort previous in-flight request before starting a new one
      this.cancelPendingRequest$.next();

      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      this.tableRequest.disbursementRequestStatus = this.status;
      this.tableRequest.searchTerm = this.searchTerm;
      return this.disbursementService
        .getDisbursement(this.tableRequest)
        .pipe(takeUntil(this.cancelPendingRequest$));
    };

    this.initialized = true;

    this.loadData();
  }

  setEmptyStateData() {
    this.emptyState = {
      title: 'No disbursement requests yet',
      subtitle: 'Customer disbursement requests will show up here.',
    };
  }

  viewMoreInfo(disbursement: DisbursementResponse) {
    this.dialog.open(DisbursementDetails, {
      backdropClass: 'backdropBackground',
      position: { right: '0' },
      panelClass: 'custom-dialog',
      closeOnNavigation: true,
      data: { disbursement },
    });
  }

  handleFilterByName(searchTerm: string) {
    this.tableRequest.searchTerm = searchTerm;
    this.page = 0;
    this.loadData();
  }

  ngOnDestroy(): void {
    this.cancelPendingRequest$.next();
    this.cancelPendingRequest$.complete();
  }
}

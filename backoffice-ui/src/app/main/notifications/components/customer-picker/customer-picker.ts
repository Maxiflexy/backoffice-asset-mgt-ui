import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatCheckbox } from '@angular/material/checkbox';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';

import { BaseTableComponent } from '../../../../shared/ui-elements/base-table/base-table-component';
import { Customer } from '../../../../core/models/class/customer.model';
import { CustomerService } from '../../../../shared/services/customer.service';
import { PagedRequest } from '../../../../core/api/paged-request';
import { CustomModalComponent } from '../../../../shared/components/custom-modal/custom-modal';
import { CustomTableComponent } from '../../../../shared/components/custom-table/custom-table';
import { CustomButtonComponent } from '../../../../shared/components/custom-button/custom-button';
import { CustomInputComponent } from '../../../../shared/components/custom-input/custom-input';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { PaginationComponent } from '../../../../shared/ui-elements/pagination/pagination.component';

export interface CustomerPickerResult {
  id: string;
  name: string;
}

@Component({
  selector: 'app-customer-picker',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CustomModalComponent,
    CustomTableComponent,
    CustomButtonComponent,
    CustomInputComponent,
    CustomEmptyStateComponent,
    PaginationComponent,
    MatCheckbox,
    NgxSkeletonLoaderModule,
  ],
  templateUrl: './customer-picker.html',
})
export class CustomerPickerModal extends BaseTableComponent<Customer> implements OnInit, OnDestroy {
  private readonly dialogRef = inject(MatDialogRef<CustomerPickerModal>);
  private readonly dialogData = inject<CustomerPickerResult[]>(MAT_DIALOG_DATA);
  private readonly customerService = inject(CustomerService);
  private readonly unsubscribe$ = new Subject<void>();

  searchControl = new FormControl('');
  tableRequest: PagedRequest & { searchTerm?: string } = new PagedRequest();

  selectedIds = signal<Set<string>>(new Set());
  selectedMap = signal<Map<string, string>>(new Map());

  selectedCount = computed(() => this.selectedIds().size);

  emptyState: EmptyStateModel = {
    title: 'No customers found',
    subtitle: 'Try adjusting your search.',
  };

  constructor() {
    super();
    if (this.dialogData?.length) {
      const ids = new Set(this.dialogData.map((c) => c.id));
      const map = new Map(this.dialogData.map((c) => [c.id, c.name]));
      this.selectedIds.set(ids);
      this.selectedMap.set(map);
    }
  }

  ngOnInit(): void {
    this.loadAllData();
    this.searchControl.valueChanges
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntil(this.unsubscribe$))
      .subscribe((val) => {
        this.tableRequest.searchTerm = val || undefined;
        this.page = 0;
        this.loadData();
      });
  }

  loadAllData(): void {
    this.loadDataCallBack = (page, pageSize) => {
      this.tableRequest.pageNumber = page;
      this.tableRequest.pageSize = pageSize;
      return this.customerService.getCustomer(this.tableRequest);
    };
    this.loadData();
  }

  isSelected(customer: Customer): boolean {
    return this.selectedIds().has(customer.id);
  }

  toggleCustomer(customer: Customer, checked: boolean): void {
    const ids = new Set(this.selectedIds());
    const map = new Map(this.selectedMap());
    if (checked) {
      ids.add(customer.id);
      map.set(customer.id, customer.name);
    } else {
      ids.delete(customer.id);
      map.delete(customer.id);
    }
    this.selectedIds.set(ids);
    this.selectedMap.set(map);
  }

  isAllCurrentPageSelected(): boolean {
    if (!this.data?.length) return false;
    const ids = this.selectedIds();
    return this.data.every((c) => ids.has(c.id));
  }

  isIndeterminate(): boolean {
    if (!this.data?.length) return false;
    const ids = this.selectedIds();
    const count = this.data.filter((c) => ids.has(c.id)).length;
    return count > 0 && count < this.data.length;
  }

  toggleSelectAll(checked: boolean): void {
    if (!this.data?.length) return;
    const ids = new Set(this.selectedIds());
    const map = new Map(this.selectedMap());
    this.data.forEach((c) => {
      if (checked) {
        ids.add(c.id);
        map.set(c.id, c.name);
      } else {
        ids.delete(c.id);
        map.delete(c.id);
      }
    });
    this.selectedIds.set(ids);
    this.selectedMap.set(map);
  }

  confirm(): void {
    const result: CustomerPickerResult[] = Array.from(this.selectedMap().entries()).map(
      ([id, name]) => ({ id, name }),
    );
    this.dialogRef.close(result);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}

import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, computed, EventEmitter, Input, Output, signal } from '@angular/core';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { CustomButtonComponent } from '../../../../../shared/components/custom-button/custom-button';
import { CustomTableComponent } from '../../../../../shared/components/custom-table/custom-table';
import {
  CustomEmptyStateComponent,
  EmptyStateModel,
} from '../../../../../shared/components/custom-empty-state/custom-empty-state.component';
import { UserGroup } from '../../../../../core/models/class/customer.model';

@Component({
  selector: 'app-banner-target-groups',
  imports: [CommonModule, CurrencyPipe, NgxSkeletonLoaderModule, CustomButtonComponent, CustomTableComponent, CustomEmptyStateComponent],
  templateUrl: './target-groups.html',
  styleUrl: './target-groups.scss',
})
export class BannerTargetGroups {
  private readonly groupsSignal = signal<UserGroup[]>([]);
  private readonly selectedSignal = signal<string[]>([]);

  @Input({ required: true })
  set groups(value: UserGroup[]) {
    this.groupsSignal.set(value || []);
  }

  get groups(): UserGroup[] {
    return this.groupsSignal();
  }

  @Input()
  set selectedIds(value: string[]) {
    this.selectedSignal.set(value || []);
  }

  /** Read-only mode hides the picker controls and selection checkboxes. */
  @Input() readonly = false;
  @Input() loading = false;

  @Output() selectedIdsChange = new EventEmitter<string[]>();

  readonly skeletonTheme = { height: '22px', 'border-radius': '4px', margin: '0' };

  readonly emptyState: EmptyStateModel = {
    title: 'No user groups',
    subtitle: 'No user groups available.',
  };

  readonly allSelected = computed(() => {
    const groups = this.groupsSignal();
    return groups.length > 0 && groups.every((group) => this.selectedSignal().includes(group.id));
  });

  selection(): string[] {
    return this.selectedSignal();
  }

  isSelected(id: string): boolean {
    return this.selectedSignal().includes(id);
  }

  toggleGroup(id: string, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    const selected = new Set(this.selectedSignal());

    if (checked) {
      selected.add(id);
    } else {
      selected.delete(id);
    }
    this.emitSelection([...selected]);
  }

  toggleAll() {
    const selected = new Set(this.selectedSignal());

    if (this.allSelected()) {
      this.groupsSignal().forEach((group) => selected.delete(group.id));
    } else {
      this.groupsSignal().forEach((group) => selected.add(group.id));
    }
    this.emitSelection([...selected]);
  }

  private emitSelection(selected: string[]) {
    this.selectedSignal.set(selected);
    this.selectedIdsChange.emit(selected);
  }
}

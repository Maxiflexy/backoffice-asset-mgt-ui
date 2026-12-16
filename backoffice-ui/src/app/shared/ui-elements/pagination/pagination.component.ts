import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { NgxPaginationModule, PaginationService } from 'ngx-pagination';

let nextInstanceId = 0;

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, NgxPaginationModule],
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent implements OnInit, OnChanges {
  @Input() element: number = 0;

  @Input() start: number = 0;
  @Input() end: number = 0;
  @Input() id!: string;
  @Input() total: number = 0;
  /** The server page size - needed so ngx-pagination's controls compute the right page count. */
  @Input() pageSize: number = 10;
  /** 1-based, matching ngx-pagination's convention (server-side `page` is usually 0-based). */
  @Input() currentPage: number = 1;
  @Output() changePage = new EventEmitter();

  private readonly paginationService = inject(PaginationService);

  // ngx-pagination's <pagination-controls> only renders real page numbers/state
  // once a matching instance is registered with PaginationService (normally
  // done by the `| paginate` pipe, which nothing here uses since paging is
  // server-side) - register/update it directly instead, keyed by a stable
  // per-instance id so multiple tables on screen don't clash.
  instanceId!: string;

  ngOnInit(): void {
    this.instanceId = this.id || `app-pagination-${nextInstanceId++}`;
    this.registerInstance();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.instanceId) {
      return;
    }
    this.registerInstance();
  }

  private registerInstance() {
    this.paginationService.register({
      id: this.instanceId,
      itemsPerPage: this.pageSize || 10,
      currentPage: this.currentPage || 1,
      totalItems: this.total || 0,
    });
    this.paginationService.change.emit(this.instanceId);
  }

  paged(event: any) {
    // ngx-pagination pages are 1-based; this app's page index is 0-based.
    this.changePage.emit(event - 1);
  }
}

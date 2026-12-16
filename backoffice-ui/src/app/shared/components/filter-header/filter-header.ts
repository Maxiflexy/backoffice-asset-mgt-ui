import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  ViewChild,
} from '@angular/core';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { debounceTime, distinctUntilChanged, filter, fromEvent, Subject, takeUntil } from 'rxjs';
import { SnackBarService } from '../../services/snackbar.service';
import { CommonModule } from '@angular/common';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { FilterBoxComponent } from '../filter-box/filter-box';

@Component({
  selector: 'app-filter-header',
  standalone: true,
  imports: [
    CommonModule,
    MatMenuModule,
    MatIconModule,
    FilterBoxComponent,
  ],
  templateUrl: './filter-header.html',
  styleUrls: ['./filter-header.scss'],
})
export class FilterHeaderComponent implements OnDestroy {
  @Input() searchPlaceholder!: string;
  @Input() title!: string;
  @Input() size: any = 0;
  @Input() isAuditLog: boolean = false;
  @Input() isAdvFilter: boolean = false;
  @Input() isAdvExport: boolean = false;
  @Input() isExportable: boolean = false;
  @Input() isFilterable: boolean = true;
  @Input() selectOptions?: any;
  @Input() dateRequired: boolean = true;
  @Input() filterRequired: boolean = false;
  @ViewChild('searchInput', { static: false })
  searchInput!: ElementRef<HTMLElement>;
  @ViewChild('filterMenuTrigger') filterMenuTrigger?: MatMenuTrigger;
  @Output() newItemEvent: EventEmitter<string> = new EventEmitter<string>();
  @Output() exportTransaction: EventEmitter<any> = new EventEmitter();
  @Output() filterTransaction: EventEmitter<any> = new EventEmitter();
  unsubscribe: Subject<boolean> = new Subject();
  searchResults!: string;
  @Output() filterSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() fileSelected: EventEmitter<any> = new EventEmitter<any>();
  noFilter: boolean = false;
  allFileTypes = [
    // 'PDF',
    'CSV',
  ];
  icons = [
    {
      type: 'filter',
      icon: 'assets/icons/filter.svg',
    },
    {
      type: 'search',
      icon: 'assets/icons/search.svg',
    },
    {
      type: 'download',
      icon: 'assets/icons/download.svg',
    },
    {
      type: 'expand',
      icon: 'assets/icons/chevron-down.svg',
    },
  ];
  initFilter = 'Filter';
  filterForm = {};

  exportOptions = {
    options: [
      {
        title: 'Format',
        formTitle: 'downloadFormat',
        options: [
          // 'PDF',
          // 'Excel',
          'CSV',
        ],
      },
    ],
  };
  constructor(
    private iconRegistry: MatIconRegistry,
    private sanitizer: DomSanitizer,
    private snackBar: SnackBarService,
  ) {
    this.icons.forEach((item) => {
      this.iconRegistry.addSvgIcon(
        item.type as string,
        this.sanitizer.bypassSecurityTrustResourceUrl(item.icon as string),
      );
    });
  }

  // ngOnInit(): void {}

  ngAfterViewInit(): void {
    if (this.searchInput) {
      this.loadSearchbar();
    }
  }

  loadSearchbar() {
    fromEvent(this.searchInput.nativeElement!, 'keyup')
      .pipe(
        takeUntil(this.unsubscribe),
        filter(Boolean),
        debounceTime(2000),
        distinctUntilChanged(),
      )
      .subscribe((e) => {
        this.searchResults = (e.target as HTMLInputElement).value.toLowerCase();
        this.newItemEvent.emit(this.searchResults);
      });
  }

  export() {
    this.exportTransaction.emit();
  }

  filterSelectionChange(value: string) {
    this.filterSelected.emit(value);
    {
      value == 'All' ? (this.initFilter = 'Filter') : (this.initFilter = value);
    }
  }

  filterChange($event: any) {
    this.filterTransaction.emit($event);
    this.noFilter = !$event ? false : true;
  }

  goBack() {
    history.back();
  }

  closeFilterMenu() {
    this.filterMenuTrigger?.closeMenu();
  }

  fileTypeSelectionChange(value: string) {
    // if (this.filterRequired && !this.noFilter && this.isFilterable) {
    //   this.snackBar.openSnackBar('you need to filter first', 'error-snackbar');
    //   return;
    // }
    this.fileSelected.emit(value);
    // console.log(value);
  }
  ngOnDestroy(): void {
    this.unsubscribe.next(true);
    this.unsubscribe.unsubscribe();
  }
}

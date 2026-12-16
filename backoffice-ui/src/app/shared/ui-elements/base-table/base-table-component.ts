import { Component, signal } from '@angular/core';
import { PagedResult } from '../../../core/api/paged-result.model';
import { ApiResponse } from '../../../core/api/api-response';
import { Observable, of } from 'rxjs';
// import { DownloadHelper } from '../../../core/helpers/file-download-helper';

@Component({
  selector: 'app-base-table-component',
  template: '',
})
export class BaseTableComponent<T> {
  public start: number = 0;
  public end: number = 0;
  public total: number = 0;
  public element!: number;
  public currentPage!: number;
  public page = 0;
  public pageSize = 10;
  public emptyData!: boolean;
  public loadingData = signal<boolean>(false);
  public data: Array<T> = [];
  public pagedResult!: PagedResult<any>;
  public loadDataCallBack!: (
    page: number,
    pageSize: number,
  ) => Observable<ApiResponse<PagedResult<T>>>;

  public loadFileDownload!: (fileType: string) => Observable<Blob>;

  public paginator: any;
  public fileType!: string;
  public fileTitle!: string;
  public loadDataFromSearchCallBack: any;

  constructor() {
    this.paginator = {
      itemsPerPage: this.pageSize,
      currentPage: 0,
      totalItems: 0,
    };
  }

  private loadDataCallbackHandler(response: ApiResponse<PagedResult<T>>) {
    this.loadingData.set(false);
    if (response.success) {
      if (response.data && Array.isArray(response.data.content)) {
        // Normalizes either this app's own PagedResult field names or Spring's
        // Page<> ones (number/totalElements/first/last) - services don't need
        // to map these themselves.
        this.pagedResult = new PagedResult(response.data);

        this.data = this.pagedResult.content;


        this.loadingData.set(false);

        this.total = this.pagedResult.totalElements ?? this.pagedResult.totalItems ?? 0;
        this.element =
          this.pagedResult.totalPages ??
          (this.pageSize > 0 ? Math.ceil(this.total / this.pageSize) : 0);
        this.currentPage = this.pagedResult.currentPage;

        if (this.data.length > 0) {
          this.start = this.page * this.pageSize + 1;
          this.end = this.page * this.pageSize + this.data.length;
        } else {
          this.start = 0;
          this.end = 0;
        }

        this.paginator.currentPage = this.pagedResult.currentPage;
        this.paginator.totalItems = this.pagedResult.totalItems;
        this.paginator.totalPages = this.pagedResult.totalPages;
      } else {
        this.start = 0;
        this.end = 0;
        this.emptyData = true;
      }
    }
  }

  public loadData() {
    this.emptyData = false;
    this.loadingData.set(true);

    this.loadDataCallBack(this.page, this.pageSize).subscribe({
      next: (response: ApiResponse<PagedResult<T>>) => {
        this.loadDataCallbackHandler(response);
      },
      error: (err: ApiResponse<void>) => {
        this.loadingData.set(false);
        this.emptyData = true;
        return of([]);
      },
    });
  }

  // public downloadFile() {
  //   this.loadingData = true;
  //   this.loadFileDownload(this.fileType).subscribe({
  //     next: (response: Blob | any) => {
  //       this.loadingData = false;
  //       const { body, isJson } = response;
  //       if (!isJson) {
  //         DownloadHelper.fileDownload(this.fileTitle, this.fileType, body);
  //       }
  //     },
  //     error: (error) => {
  //       this.loadingData = false;
  //       console.log(error);
  //     },
  //   });
  // }

  public pageChanged(pageInfo: number) {
    this.page = pageInfo;
    this.paginator.currentPage = pageInfo;
    this.loadData();
  }
}

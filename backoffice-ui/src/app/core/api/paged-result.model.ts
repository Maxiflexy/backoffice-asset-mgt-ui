/**
 * Created by Stephen on 28/01/2021.
 */

export class PagedResult<T> {
  public totalItems: number;

  public totalElements: number;

  public totalPages: number;

  public currentPage: number;

  public content: Array<T>;

  public empty: boolean;

  public firstPage: boolean;

  public lastPage: boolean;

  constructor(obj?: any) {
    this.content = (obj && obj.content) || [];
    // Accepts either this app's own field names, or Spring's Page<> ones
    // (number/totalElements/first/last) - so no per-service mapping is needed.
    this.currentPage = obj?.currentPage ?? obj?.number ?? 0;
    this.totalItems = obj?.totalItems ?? obj?.totalElements ?? obj?.total ?? 0;
    this.totalElements = obj?.totalElements ?? obj?.totalItems ?? obj?.total ?? 0;
    this.totalPages =
      obj?.totalPages ??
      (this.totalElements > 0
        ? Math.ceil(this.totalElements / (obj?.pageSize || obj?.size || 10))
        : 0);
    this.empty = obj?.empty ?? (this.content.length === 0);
    this.firstPage = obj?.firstPage ?? obj?.first ?? (this.currentPage === 0);
    this.lastPage =
      obj?.lastPage ??
      obj?.last ??
      (this.totalPages > 0 ? this.currentPage >= this.totalPages - 1 : true);
  }
}

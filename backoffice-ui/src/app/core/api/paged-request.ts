
/**
 * Created by Stephen on 4/08/2024.
 */

export class PagedRequest {
  public pageNumber = 0;

  public pageSize = 15;

  constructor(obj?: any) {
    this.pageNumber = (obj && obj.pageNumber) || 0;
    this.pageSize = (obj && obj.pageSize) || 15;
  }
}



/**
 * Created by Stephen on 28/01/2021.
 */
export class ApiResponse<T> {
  public description: string;

  public traceId: string;

  public responseMessage: string;

  public serviceCode: string;

  public success: boolean;

  public data: T;

  public message: string;

  public errors: Array<T>;

  constructor(obj?: any) {
    this.description = (obj && obj.description) || null;
    this.traceId = (obj && obj.traceId) || null;
    this.responseMessage = (obj && obj.responseMessage) || null;
    this.serviceCode = (obj && obj.serviceCode) || null;
    this.success = (obj && obj.success) || null;
    this.data = (obj && obj.result) || null;
    this.message = (obj && obj.message) || null;
    this.errors = (obj && obj.errors) || null;
  }
}

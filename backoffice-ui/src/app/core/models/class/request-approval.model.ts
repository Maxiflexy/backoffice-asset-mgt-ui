export enum RequestStatus {
  NOT_TREATED = 'NOT_TREATED',
  SUBMITTED = 'SUBMITTED',
  TREATED = 'TREATED',
  EXECUTED = 'EXECUTED',
  EXECUTING = 'EXECUTING',
  DECLINED = 'DECLINED',
  FAILED = 'FAILED',
  COMPLETED_WITH_ERROR = 'COMPLETED_WITH_ERROR',
  COMPLETED = 'COMPLETED',
}

type RequestStatusType =
  | 'NOT_TREATED'
  | 'SUBMITTED'
  | 'TREATED'
  | 'EXECUTED'
  | 'EXECUTING'
  | 'DECLINED'
  | 'FAILED'
  | 'COMPLETED_WITH_ERROR'
  | 'COMPLETED';

export class RequestApprovalResponse {
  public id: string;
  public description: string;
  public dataToUpdate: string;
  public requesterUsername: string;
  public approved: boolean;
  public status: RequestStatusType;
  public approvalRequestType: string;
  public permission: string;
  public createdAt: string;
  public requesterEmail: string;
  public requesterFullName: string;
  public approvalFullName: string;
  public approvalEmail: string;
  public approvalUsername: string;
  public treatedAt: string;
  public comment: string;
  public permissions: string[];

  constructor(obj?: any) {
    this.id = obj?.id || '';
    this.description = obj?.description || '';
    this.dataToUpdate = obj?.dataToUpdate || '';
    this.requesterUsername = obj?.requesterUsername || '';
    this.approved = obj?.approved || false;
    this.status = obj?.status || '';
    this.approvalRequestType = obj?.approvalRequestType || '';
    this.permission = obj?.permission || '';
    this.createdAt = obj?.createdAt || '';
    this.requesterEmail = obj?.requesterEmail || '';
    this.requesterFullName = obj?.requesterFullName || '';
    this.permissions = obj?.permissions || [];
    this.approvalFullName = obj?.approvalFullName || '';
    this.approvalUsername = obj?.approvalUsername || '';
    this.treatedAt = obj?.treatedAt || '';
    this.approvalEmail = obj?.approvalEmail || '';
    this.comment = obj?.comment || '';
  }
}

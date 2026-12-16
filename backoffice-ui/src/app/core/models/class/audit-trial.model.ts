export class AuditTrial {
  public id: string;
  public requestId: string;
  public action: string;
  public actor: string;
  public actorId: string;
  public actorFullName: string;
  public requestMethod: string;
  public requestPath: string;
  public success: boolean;
  public clientIp: string;
  public userAgent: string;
  public latencyCategory: string;
  public duration: string;
  public activity: string;
  public finalState: any;
  public initialState: any;
  public createdAt: string;

  constructor(obj?: any) {
    this.id = obj?.id || '';
    this.requestId = obj?.requestId || '';
    this.action = obj?.action || '';
    this.actor = obj?.actor || '';
    this.actorId = obj?.actorId || '';
    this.actorFullName = obj?.actorFullName || '';
    this.requestMethod = obj?.requestMethod || '';
    this.requestPath = obj?.requestPath || '';
    this.success = obj?.success || false;
    this.clientIp = obj?.clientIp || '';
    this.userAgent = obj?.userAgent || '';
    this.latencyCategory = obj?.latencyCategory || '';
    this.duration = obj?.duration || '';
    this.activity = obj?.activity || '';
    this.finalState = obj?.finalState ?? '';
    this.initialState = obj?.initialState ?? '';
    this.createdAt = obj?.createdAt || '';
  }
}

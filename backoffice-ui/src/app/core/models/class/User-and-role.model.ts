import { PagedRequest } from '../../api/paged-request';

export class BackOfficeUser {
  public id: string;
  public email: string;
  public username: string;
  public firstName: string;
  public lastName: string;
  public phoneNumber: string;
  public activated: boolean;
  public isActive: boolean;
  public isDefaultPassword: boolean;
  public roleId: string;
  public roleName: string;
  public passwordExpiresAt: string;
  public createdAt: string;
  public permissionCodes: string[];

  constructor(obj?: any) {
    this.id = obj?.id || '';
    this.email = obj?.email || '';
    this.username = obj?.username || '';
    this.firstName = obj?.firstName || '';
    this.lastName = obj?.lastName || '';
    this.phoneNumber = obj?.phoneNumber || '';
    this.activated = obj?.activated || false;
    this.isActive = obj?.isActive || false;
    this.isDefaultPassword = obj?.isDefaultPassword || false;
    this.roleId = obj?.roleId || '';
    this.roleName = obj?.roleName || '';
    this.passwordExpiresAt = obj?.passwordExpiresAt || '';
    this.createdAt = obj?.createdAt || '';
    this.permissionCodes = obj?.permissions || [];
  }
}

export type UserType = 'LOCAL' | 'EXTERNAL';

export interface IBackOfficeInviteRequest {
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
  userType: UserType;
}

export interface IUpdateBackOfficeUser {
  backofficeUserId: string;
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
}

export class BackOfficeUserRole {
  public id: string;
  public name: string;
  public description: string;
  public isSuperRole: boolean;
  public isEnabled: boolean;
  public permissionCodes: string[];
  public createdAt: string;
  public userCount: number;

  constructor(obj?: any) {
    this.id = obj?.id || '';
    this.name = obj?.name || '';
    this.description = obj?.description || '';
    this.isSuperRole = obj?.isSuperRole || false;
    this.isEnabled = obj?.isEnabled || false;
    this.permissionCodes = obj?.permissionCodes || [];
    this.createdAt = obj?.createdAt || '';
    this.userCount = obj?.userCount || 0;
  }
}

interface IRoleUsers {
  id: string;
  email: string;
  lastName: string;
  firstName: string;
  phoneNumber: string;
}

export class BackOfficeRoleDetails extends BackOfficeUserRole {
  public users: IRoleUsers[];

  constructor(obj?: any) {
    super(obj);
    this.users = obj?.users || [];
  }
}

export interface IcreateBackoffice {
  name: string;
  desciption: string;
  permissionCodes: string[];
}

export interface IChangePassword {
  currentPassword: string;
  newPassword: string;
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export enum InviteStatus {
  ACCEPTED = 'ACCEPTED',
  PENDING = 'PENDING',
  CANCELLED = 'CANCELLED',
}

export const USER_STATUS_FILTER_OPTIONS = [UserStatus.ACTIVE, UserStatus.INACTIVE];
export const USER_INVITE_STATUS_FILTER_OPTIONS = [
  InviteStatus.ACCEPTED,
  InviteStatus.PENDING,
  InviteStatus.CANCELLED,
];

export class UserRequest extends PagedRequest {
  status: UserStatus;
  searchTerm: string;
  inviteStatus: InviteStatus;

  constructor(obj?: any) {
    super(obj);
    this.status = obj?.status || '';
    this.searchTerm = obj?.searchTerm || '';
    this.inviteStatus = obj?.inviteStatus || '';
  }
}

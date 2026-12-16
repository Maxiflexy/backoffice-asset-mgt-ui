export interface ToggleCustomerStatus {
  id: string;
  status: boolean;
}

export enum CustomerStatus {
  ACTIVE = 'ACTIVE',
  DISABLED = 'DISABLED',
}

export class Customer {
  public customerCode: string;
  public id: string;
  public name: string;
  public email: string;
  public phoneNumber: string;
  public gender: string;
  public status: CustomerStatus;

  // Populated by GET /customer/{customerId} (the full profile fetch) -
  // the list endpoint above doesn't return these.
  public title: string;
  public firstName: string;
  public lastName: string;
  public dateOfBirth: string;
  public bvn: string;
  public nin: string;
  public photo: string;
  public customerGroup: string;

  //These fields are only populated by GET /api/v1/backoffice/user-group/{id}/customers
  public customerId: string;
  public customerName: string;

  constructor(obj?: any) {
    this.customerCode = obj?.customerCode || '';
    this.id = obj?.id || obj?.customerId || '';
    this.firstName = obj?.firstName || '';
    this.lastName = obj?.lastName || '';
    this.name = obj?.name || [this.firstName, this.lastName].filter(Boolean).join(' ');
    this.email = obj?.email || '';
    this.phoneNumber = obj?.phoneNumber || '';
    this.gender = obj?.gender || '';
    this.status = obj?.status || '';

    this.title = obj?.title || '';
    this.dateOfBirth = obj?.dateOfBirth || '';
    this.bvn = obj?.bvn || '';
    this.nin = obj?.nin || '';
    this.photo = obj?.photo || '';
    this.customerGroup = obj?.customerGroup || '';

    this.customerId = obj?.customerId || '';
    this.customerName = obj?.customerName || '';
  }
}

export class UserGroup {
  public id: string;
  public name: string;
  public transactionLimit: number;
  public customerCount: number;

  constructor(obj?: any) {
    this.id = obj?.id || '';
    this.name = obj?.name || '';
    this.transactionLimit = obj?.transactionLimit || 0;
    this.customerCount = obj?.customerCount || 0;
  }
}

export interface CreateGroup {
  name: string;
  transactionLimit: string;
}

export interface AssignSingleUserGroup {
  userGroupId: string;
  customerId: string;
}

export interface AssignMultipleUserGroup {
  userGroupId: string;
  customerIds: string[];
}

export class CustomerInvestmentDto {
  public id: string;
  public investmentLabel: string;
  public accountNumber: string;
  public productId: string;
  public productName: string;
  public productCategoryName: string;
  public productCategoryClass: string;
  public currency: string;
  public depositAmount: number;
  public maturityAmount: number;
  public maturityDate: string;
  public annualInterestRate: number;
  public depositTerm: number;
  public depositTermUnit: string;
  public accountStatus: string;
  public accountBalance: number;
  public availableBalance: number;
  public unitsHeld: number | null;
  public currentUnitPrice: number | null;
  public description: string;
  public createdAt: string;

  constructor(obj?: any) {
    this.id = obj?.id || '';
    this.investmentLabel = obj?.investmentLabel || '';
    this.accountNumber = obj?.accountNumber || '';
    this.productId = obj?.productId || '';
    this.productName = obj?.productName || '';
    this.productCategoryName = obj?.productCategoryName || '';
    this.productCategoryClass = obj?.productCategoryClass || '';
    this.currency = obj?.currency || '';
    this.depositAmount = obj?.depositAmount ?? 0;
    this.maturityAmount = obj?.maturityAmount ?? 0;
    this.maturityDate = obj?.maturityDate || '';
    this.annualInterestRate = obj?.annualInterestRate ?? 0;
    this.depositTerm = obj?.depositTerm ?? 0;
    this.depositTermUnit = obj?.depositTermUnit || '';
    this.accountStatus = obj?.accountStatus || '';
    this.accountBalance = obj?.accountBalance ?? 0;
    this.availableBalance = obj?.availableBalance ?? 0;
    this.unitsHeld = obj?.unitsHeld ?? null;
    this.currentUnitPrice = obj?.currentUnitPrice ?? null;
    this.description = obj?.description || '';
    this.createdAt = obj?.createdAt || '';
  }
}

export class CustomerEmergencyContactDto {
  public contactName: string;
  public email: string;
  public phoneNumber: string;
  public relationship: string;
  public sourceOfIncome: string;
  public address: string;
  public dateOfBirth: string;

  constructor(obj?: any) {
    this.contactName = obj?.contactName || '';
    this.email = obj?.email || '';
    this.phoneNumber = obj?.phoneNumber || '';
    this.relationship = obj?.relationship || '';
    this.sourceOfIncome = obj?.sourceOfIncome || '';
    this.address = obj?.address || '';
    this.dateOfBirth = obj?.dateOfBirth || '';
  }
}

export class InvestmentRequest {
  public accountStatus: string;
  public searchTerm: string;
  public pageNumber: number;
  public pageSize: number;

  constructor(obj?: any) {
    this.accountStatus = obj?.accountStatus || '';
    this.searchTerm = obj?.searchTerm || '';
    this.pageNumber = obj?.pageNumber ?? 0;
    this.pageSize = obj?.pageSize ?? 15;
  }
}

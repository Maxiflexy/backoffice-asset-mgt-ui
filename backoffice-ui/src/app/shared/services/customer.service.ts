import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { APIHelper } from '../../core/helpers/api-helpers';
import { ConfigService } from '../../config.service';
import { StringHelper } from '../../core/helpers/strings-helper';
import {
  AssignMultipleUserGroup,
  AssignSingleUserGroup,
  Customer,
  CustomerInvestmentDto,
  CustomerEmergencyContactDto,
} from '../../core/models/class/customer.model';
import { ITreatBankInfo } from '../../core/models/class/customer-kyc.model';

@Injectable({
  providedIn: 'root',
})
export class CustomerService {
  private readonly http = inject(APIHelper);
  private configService = inject(ConfigService);

  private readonly customerUrl = `/api/v1/backoffice`;

  getCustomer(request: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.customerUrl}/customer?${request}`;
    return this.http.getEncryptedWithAuth(url).pipe(
      map((response: any) => {
        if (Array.isArray(response?.data?.content)) {
          response.data.content = response.data.content.map((item: any) => new Customer(item));
        }
        return response;
      }),
    );
  }

  getCustomerProfile(customerId: string) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.customerUrl}/customer/${customerId}`;
    return this.http.getEncryptedWithAuth(url).pipe(
      map((response: any) => {
        if (response?.data) {
          response.data = new Customer(response.data);
        }
        return response;
      }),
    );
  }

  toggleCustomerStatus(request: any) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/${request.id}/toggle-status?active=${request.status}`;
    return this.http.putEncryptedWithAuth(url, {});
  }

  getCustomerUserGroups(request: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.customerUrl}/user-group?${request}`;
    return this.http.getEncryptedWithAuth(url);
  }

  getCustomerUserGroupById(id: string) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.customerUrl}/user-group/${id}`;
    return this.http.getEncryptedWithAuth(url);
  }

  getGroupCustomers(id: string, request?: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/user-group/${id}/customers?${request}`;
    return this.http.getEncryptedWithAuth(url);
  }

  createCustomerUserGroup(request: any) {
    const url = this.configService.ROOT_SERVICE_BASE_URL + `${this.customerUrl}/user-group`;
    return this.http.postEncryptedWithAuth(url, request);
  }

  assignSingleUserGroup(request: AssignSingleUserGroup) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/${request.customerId}/user-group?userGroupId=${request.userGroupId}`;
    return this.http.putEncryptedWithAuth(url, {});
  }

  assignMultipleUserGroup(request: AssignMultipleUserGroup) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.customerUrl}/customer/user-group/bulk`;
    return this.http.putEncryptedWithAuth(url, request);
  }

  getCustomerAudit(id: string, request: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/${id}/audit-trail?${request}`;
    return this.http.getEncryptedWithAuth(url);
  }

  getCustomerTransactionById(id: string, request: any) {
    request = StringHelper.toUrlString(StringHelper.removeEmptyProperties(request));
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/${id}/transactions?${request}`;
    return this.http.getEncryptedWithAuth(url);
  }

  getCustomerInvestmentById(id: string, request: any) {
    request = StringHelper.toUrlString(StringHelper.removeEmptyProperties(request));
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/${id}/investments?${request}`;
    return this.http.getEncryptedWithAuth(url).pipe(
      map((response: any) => {
        if (Array.isArray(response?.data?.content)) {
          response.data.content = response.data.content.map(
            (item: any) => new CustomerInvestmentDto(item),
          );
        }
        return response;
      }),
    );
  }

  getCustomerEmergencyContactById(id: string, request: any) {
    request = StringHelper.toUrlString(StringHelper.removeEmptyProperties(request));
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/${id}/emergency-contact?${request}`;
    return this.http.getEncryptedWithAuth(url).pipe(
      map((response: any) => {
        if (Array.isArray(response?.data?.content)) {
          response.data.content = response.data.content.map(
            (item: any) => new CustomerEmergencyContactDto(item),
          );
        }
        return response;
      }),
    );
  }

  getCustomerEmergencyContact(id: string) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/${id}/emergency-contact`;
    return this.http.getEncryptedWithAuth(url);
  }

  getCustomerTransaction(request: any) {
    request = StringHelper.toUrlString(StringHelper.removeEmptyProperties(request));
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/transactions?${request}`;
    return this.http.getEncryptedWithAuth(url);
  }

  exportTransaction(request?: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/transactions/export?${request}`;
    return this.http.getAsBlob(url);
  }

  exportCustomer(request?: any) {
    request = StringHelper.toUrlString(request);
    const url =
      this.configService.ROOT_SERVICE_BASE_URL + `${this.customerUrl}/customer/export?${request}`;
    return this.http.getAsBlob(url);
  }

  getBankUpdateInfo(request: any) {
    request = StringHelper.toUrlString(StringHelper.removeEmptyProperties(request));
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/update-requests?requestType=BANK_INFORMATION&${request}`;
    return this.http.getEncryptedWithAuth(url);
  }

  treatBankInfo(request: ITreatBankInfo) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/update-requests/treat`;
    return this.http.putEncryptedWithAuth(url, request);
  }

  getUserGroupLimits(groupId: string) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/user-group/${groupId}/limits`;
    return this.http.getEncryptedWithAuth(url);
  }

  setUserGroupLimits(groupId: string, request: { limitAmounts: { limitActivity: string; limitAmount: number }[] }) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/user-group/${groupId}/limits`;
    return this.http.postEncryptedWithAuth(url, request);
  }

  getCustomerLimits(customerId: string) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/${customerId}/limits`;
    return this.http.getEncryptedWithAuth(url);
  }

  setCustomerLimits(customerId: string, request: { limitAmounts: { limitActivity: string; limitAmount: number }[] }) {
    const url =
      this.configService.ROOT_SERVICE_BASE_URL +
      `${this.customerUrl}/customer/${customerId}/limits`;
    return this.http.postEncryptedWithAuth(url, request);
  }
}

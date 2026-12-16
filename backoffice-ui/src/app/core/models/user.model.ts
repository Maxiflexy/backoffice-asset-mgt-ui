/**
 * Created by Stephen on 10/08/2022.
 */

export class User {
  public bankName: string;

  public bankOrganizationId: string;

  public profileActivated: string;

  public name: string;

  public username: string;

  public firstName: string;

  public organizationId: string;

  public email: string;

  public role: string;

  public id: string;

  public logo: string;

  public primaryColor: string;

  public secondaryColor: string;

  public proceed: string;

  constructor(obj?: any) {
    this.bankName = (obj && obj.bankName) || '';
    this.bankOrganizationId = (obj && obj.bankOrganizationId) || '';
    this.name = (obj && obj.name) || '';
    this.username = (obj && obj.username) || '';
    this.firstName = (obj && obj.firstName) || '';
    this.organizationId = (obj && obj.organizationId) || '';
    this.email = (obj && obj.email) || '';
    this.role = (obj && obj.role) || '';
    this.id = (obj && obj.id) || '';
    this.profileActivated = (obj && obj.profileActivated) || '';
    this.logo = (obj && obj.logo) || '';
    this.primaryColor = (obj && obj.primaryColor) || '';
    this.secondaryColor = (obj && obj.secondaryColor) || '';
    this.proceed = (obj && obj.proceed) || '';
  }
}

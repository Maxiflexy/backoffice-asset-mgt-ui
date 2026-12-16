export class SupportContact {
  public phoneNumber: string;
  public emailAddress: string;

  constructor(obj?: any) {
    this.phoneNumber = obj?.phoneNumber ?? '';
    this.emailAddress = obj?.emailAddress ?? '';
  }
}

export class SupportSocialLinks {
  public twitter: string;
  public linkedin: string;
  public facebook: string;
  public instagram: string;
  public whatsapp: string;

  constructor(obj?: any) {
    this.twitter = obj?.twitter ?? '';
    this.linkedin = obj?.linkedin ?? '';
    this.facebook = obj?.facebook ?? '';
    this.instagram = obj?.instagram ?? '';
    this.whatsapp = obj?.whatsapp ?? '';
  }
}

export class SupportSettings {
  public contact: SupportContact;
  public socialLinks: SupportSocialLinks;

  constructor(obj?: any) {
    this.contact = new SupportContact(obj?.contact);
    this.socialLinks = new SupportSocialLinks(obj?.socialLinks);
  }
}

export interface UpdateSupportContact {
  phoneNumber: string;
  emailAddress: string;
}

export interface UpdateSupportSocialLinks {
  twitter: string;
  linkedin: string;
  facebook: string;
  instagram: string;
  whatsapp: string;
}

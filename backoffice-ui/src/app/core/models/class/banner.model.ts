import { PagedRequest } from '../../api/paged-request';
import { UserGroup } from './customer.model';

export type CampaignStatus = 'DISABLED' | 'SCHEDULED' | 'ACTIVE' | 'EXPIRED';

export type CampaignType = 'BANNER' | 'ADVERTISEMENT';

/** Enable/disable share the same endpoint shape: /campaigns/{id}/{action}. */
// /api/v1/campaigns/{campaignId}/enable
export type CampaignStatusAction = 'enable' | 'disable';

/** A campaign record as returned by `GET /api/v1/campaigns`. */
export class Banner {
  public campaignId: string;
  public title: string;
  public subtitle: string;
  public campaignType: CampaignType;
  public campaignStatus: CampaignStatus;
  public webImageUrl: string;
  public mobileImageUrl: string;
  public linkUrl: string;
  public startDate: string;
  public endDate: string;
  public enabled: boolean;
  public userGroups: UserGroup[];
  /** Convenience list of ids for the audience picker. */
  public userGroupIds: string[];
  public createdAt: string;
  public updatedAt: string;

  constructor(obj?: any) {
    const userGroups: any[] = obj?.userGroups || [];

    this.campaignId = obj?.campaignId || obj?.id || '';
    this.title = obj?.title || '';
    this.subtitle = obj?.subtitle || '';
    this.campaignType = obj?.campaignType || 'BANNER';
    this.campaignStatus = obj?.campaignStatus || '';
    this.webImageUrl = obj?.webImageUrl || '';
    this.mobileImageUrl = obj?.mobileImageUrl || '';
    this.linkUrl = obj?.linkUrl || '';
    this.startDate = obj?.startDate || '';
    this.endDate = obj?.endDate || '';
    this.enabled = obj?.enabled ?? true;
    this.userGroups = obj?.userGroups || [];

    this.userGroupIds = this.userGroups.map((group) => group.id);
    this.createdAt = obj?.createdAt || '';
    this.updatedAt = obj?.updatedAt || '';
  }
}

/** Query for the paginated campaign list. */
export interface BannerListRequest extends PagedRequest {
  campaignStatus?: CampaignStatus | '';
  campaignType?: CampaignType;
}

/** Fields shared by the create and update multipart submissions. */
export interface BannerFormRequest {
  title: string;
  subtitle: string;
  linkUrl: string;
  startDate: string | null;
  endDate: string | null;
  enabled: boolean;
  webImage: File | null;
  mobileImage: File | null;
  userGroupIds: string[];
}

export interface CreateBannerRequest extends BannerFormRequest {}

export interface UpdateBannerRequest extends BannerFormRequest {
  campaignId: string;
}

/** Confirmation copy for the enable/disable action, shared by the list and details pages. */
export function getBannerStatusConfirmation(enabled: boolean) {
  const action: CampaignStatusAction = enabled ? 'disable' : 'enable';

  return {
    title: `${enabled ? 'Disable' : 'Enable'} Banner?`,
    description: `You’re about to ${action} this banner. ${
      enabled
        ? 'It will stop showing on the app until you enable it again.'
        : 'It will start showing on the app to its target audience.'
    }`,
    cancelBtnText: 'No, cancel',
    confirmBtnText: `Yes, ${action} banner`,
  };
}

/** Status values accepted by the `campaignStatus` filter. */
export const BANNER_STATUS_FILTER_OPTIONS = {
  options: ['All', 'Active', 'Scheduled', 'Disabled', 'Expired'],
};

/** Local filters for the user-group picker - not an API contract. */
export const USER_GROUP_FILTER_OPTIONS = {
  options: ['All groups', 'Selected groups', 'Unselected groups'],
};

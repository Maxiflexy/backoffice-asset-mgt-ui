import { Banner } from '../../core/models/class/banner.model';
import { UserGroup } from '../../core/models/class/customer.model';

export interface BannerState {
  banners: Banner[];
  currentBanner: Banner | null;
  userGroups: UserGroup[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
  groupsLoading: boolean;
  saving: boolean;
  saveSuccess: boolean;
  toggling: boolean;
  toggleSuccess: boolean;
  toggleError: boolean;
  deleting: boolean;
  deleteSuccess: boolean;
}

export const initialState: BannerState = {
  banners: [],
  currentBanner: null,
  userGroups: [],
  loading: false,
  loaded: false,
  error: null,
  groupsLoading: false,
  saving: false,
  saveSuccess: false,
  toggling: false,
  toggleSuccess: false,
  toggleError: false,
  deleting: false,
  deleteSuccess: false,
};

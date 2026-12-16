import { SupportSettings } from '../../core/models/class/support-settings.model';

export interface SupportSettingsState {
  loading: boolean;
  success: boolean;
  savingContact: boolean;
  contactUpdateSuccess: boolean;
  savingSocialLinks: boolean;
  socialLinksUpdateSuccess: boolean;
  error: string | null;
  response: SupportSettings | null;
}

export const initialState: SupportSettingsState = {
  loading: false,
  success: false,
  savingContact: false,
  contactUpdateSuccess: false,
  savingSocialLinks: false,
  socialLinksUpdateSuccess: false,
  error: null,
  response: null,
};

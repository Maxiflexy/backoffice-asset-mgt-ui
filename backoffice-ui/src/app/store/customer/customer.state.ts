export interface CustomerState {
  loading: boolean;
  successUserGroup: boolean;
  successUserGroupById: boolean;

  success: boolean;
  creating: boolean;
  createSuccess: boolean;
  updating: boolean;
  updateSuccess: boolean;
  deleting: boolean;
  deleteSuccess: boolean;
  toggling: boolean;
  toggleSuccess: boolean;
  assigning: boolean;
  assignSuccess: boolean;
  error: string | null;
  response: any;
}

export const initialState: CustomerState = {
  loading: false,
  successUserGroup: false,
  successUserGroupById: false,
  success: false,
  creating: false,
  createSuccess: false,
  updating: false,
  updateSuccess: false,
  deleting: false,
  deleteSuccess: false,
  toggling: false,
  toggleSuccess: false,
  assigning: false,
  assignSuccess: false,
  error: null,
  response: null,
};

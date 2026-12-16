export interface RoleState {
  loading: boolean;
  creating: boolean;
  createSuccess: boolean;
  updating: boolean;
  toggling: boolean;
  success: boolean;
  updateSuccess: boolean;
  PermissionSuccess: boolean;
  deleting: boolean;
  deleteSuccess: boolean;
  toggleSuccess: boolean;
  error: string | null;
  response: any;
}

export const initialState: RoleState = {
  loading: false,
  creating: false,
  createSuccess: false,
  updating: false,
  updateSuccess: false,
  success: false,
  PermissionSuccess: false,
  deleting: false,
  deleteSuccess: false,
  toggling: false,
  toggleSuccess: false,
  error: null,
  response: null,
};

export interface RequestApprovalState {
  loading: boolean;
  loadingApprovalRequestById: boolean;
  approving: boolean;
  declining: boolean;

  success: boolean;
  approvalRequestByIdSuccess: boolean;
  approvingSuccess: boolean;
  decliningSuccess: boolean;
  error: string | null;
  response: any;
}

export const initialState: RequestApprovalState = {
  loading: false,
  loadingApprovalRequestById: false,
  approving: false,
  declining: false,

  success: false,
  approvalRequestByIdSuccess: false,
  approvingSuccess: false,
  decliningSuccess: false,
  error: null,
  response: null,
};

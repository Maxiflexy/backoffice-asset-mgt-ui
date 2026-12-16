export interface ProductCategoryState {
  loading: boolean;
  creating: boolean;
  createSuccess: boolean;
  updating: boolean;
  updateSuccess: boolean;
  success: boolean;
  error: string | null;
  response: any;
}

export const initialState: ProductCategoryState = {
  loading: false,
  creating: false,
  createSuccess: false,
  updating: false,
  updateSuccess: false,
  success: false,
  error: null,
  response: null,
};

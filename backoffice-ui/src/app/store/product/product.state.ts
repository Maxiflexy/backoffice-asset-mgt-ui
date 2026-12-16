import { ProductTemplate } from '../../core/models/class/product-template.model';

export interface ProductState {
  loading: boolean;
  creating: boolean;
  createSuccess: boolean;
  updating: boolean;
  updateSuccess: boolean;
  toggling: boolean;
  toggleSuccess: boolean;
  success: boolean;
  templateLoading: boolean;
  templateSuccess: boolean;
  template: ProductTemplate | null;
  error: string | null;
  response: any;
}

export const initialState: ProductState = {
  loading: false,
  creating: false,
  createSuccess: false,
  updating: false,
  updateSuccess: false,
  toggling: false,
  toggleSuccess: false,
  success: false,
  templateLoading: false,
  templateSuccess: false,
  template: null,
  error: null,
  response: null,
};

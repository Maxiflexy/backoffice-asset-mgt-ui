import { directives } from '../directives';
import { SnackBarComponent } from '../ui-elements/snackbar/snackbar';
import { CustomButtonComponent } from './custom-button/custom-button';
import { CustomInputComponent } from './custom-input/custom-input';
import { CustomOtpInputComponent } from './custom-otp-input/custom-otp-input';

const components = [
  ...directives,
  CustomInputComponent,
  CustomButtonComponent,
  SnackBarComponent,
  CustomOtpInputComponent,
];

export { components };

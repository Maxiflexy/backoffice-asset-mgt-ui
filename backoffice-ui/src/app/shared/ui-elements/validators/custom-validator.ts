import {
  AbstractControl,
  FormControl,
  UntypedFormControl,
  UntypedFormGroup,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { InputPatterns, WeakPasswords } from './input-patterns.constant';

export class CustomValidator {
  /**
   * Social profile links: optional http(s):// and www. prefix, the platform host (plus any required path,
   * e.g. linkedin.com/in/), then a profile path. The whatsapp entry also accepts a plain phone number.
   */
  static readonly SOCIAL_LINK_PATTERNS = {
    twitter: /^(https?:\/\/)?(www\.)?(x|twitter)\.com\/[A-Za-z0-9._%/?=&-]+$/i,
    linkedin: /^(https?:\/\/)?(www\.)?linkedin\.com\/(in|company|school)\/[A-Za-z0-9._%/?=&-]+$/i,
    facebook: /^(https?:\/\/)?(www\.)?facebook\.com\/[A-Za-z0-9._%/?=&-]+$/i,
    instagram: /^(https?:\/\/)?(www\.)?instagram\.com\/[A-Za-z0-9._%/?=&-]+$/i,
    // A phone number, or a wa.me link that opens WhatsApp on the web (optionally with a prefilled message)
    whatsapp:
      /^(\+?[0-9]{8,15}|(https?:\/\/)?(www\.)?wa\.me\/[0-9]{6,15}\/?(?:\?[A-Za-z0-9._%?=&+-]*)?)$/,
  };

  /** Social link validator; reports the generic `pattern` error so form inputs render their usual message. */
  static socialLinkValidator(
    platform: keyof typeof CustomValidator.SOCIAL_LINK_PATTERNS,
  ): ValidatorFn {
    return CustomValidator.patternValidator(CustomValidator.SOCIAL_LINK_PATTERNS[platform], {
      pattern: true,
    });
  }

  /** url link validator. */
  static urlLinkValidator(): ValidatorFn {
    return CustomValidator.patternValidator(InputPatterns.URL, {
      pattern: true,
    });
  }

  static patternValidator(regex: RegExp, error: ValidationErrors): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      if (!control.value) {
        return null;
      }
      const valid = regex.test(control.value);
      return valid ? null : error;
    };
  }

  static MatchValidator(source: string, target: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const sourceCtrl = control.get(source);
      const targetCtrl = control.get(target);

      return sourceCtrl && targetCtrl && sourceCtrl.value !== targetCtrl.value
        ? { mismatch: true }
        : null;
    };
  }

  static passwordMatchingValidatior: ValidatorFn = (
    control: AbstractControl,
  ): ValidationErrors | null => {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    return password?.value === confirmPassword?.value ? null : { notmatched: true };
  };

  static validateAllFormFields(formGroup: UntypedFormGroup) {
    Object.keys(formGroup.controls).forEach((field) => {
      const control = formGroup.get(field);
      if (control instanceof UntypedFormControl) {
        control.markAsTouched({ onlySelf: true });
      } else if (control instanceof UntypedFormGroup) {
        this.validateAllFormFields(control);
      }
    });
  }

  static expiryDateValidator(control: FormControl) {
    const expiryPattern = /^(0[1-9]|1[0-2])\/?([0-9]{2})$/;
    if (control.value && !expiryPattern.test(control.value)) {
      return { invalidExpiry: true };
    }
    return null;
  }

  static commonPasswordValidator(): ValidatorFn {
    const commonPasswords = WeakPasswords;

    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;

      const lowerCasePassword = control.value.toLowerCase();
      if (commonPasswords.some((weak) => lowerCasePassword.includes(weak))) {
        return { commonPassword: true }; // Block common passwords
      }

      return null;
    };
  }

  static strongPasswordValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const password = control.value as string;

      if (!password) return null; // Skip validation if empty (handled by required)

      // Convert to lowercase for case-insensitive weak password check
      const lowerCasePassword = password.toLowerCase();
      if (WeakPasswords.some((weak) => lowerCasePassword.includes(weak))) {
        return { weakPassword: true }; // Block common passwords
      }

      const strongRegex = InputPatterns.PASSWORD;

      if (!strongRegex.test(password)) {
        return { weakStructure: true }; // Block weak passwords
      }

      return null; // ✅ Password is strong
    };
  }
}

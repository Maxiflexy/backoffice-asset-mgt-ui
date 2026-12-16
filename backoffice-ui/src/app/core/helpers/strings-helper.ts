import { ApiResponse } from '../api/api-response';
import parsePhoneNumberFromString, { isValidPhoneNumber } from 'libphonenumber-js';
import { EncryptionUtils } from './encryption-helper';

export class StringHelper {
  public isValidString = StringHelper.isValidString;

  public static toUrlString(obj: Object): string {
    let urlString = '';
    let prop: keyof Object;
    for (prop in obj) {
      if (obj.hasOwnProperty(prop)) {
        if (obj[prop] != null && obj[prop].constructor === Array) {
          const keys = Object.values(prop);
          keys.forEach((i: any) => {
            urlString += `${prop}=${i}&`;
          });
        } else {
          if (obj[prop] != null) {
            urlString += prop + '=' + obj[prop] + '&';
          }
        }
      }
    }
    return urlString.substr(0, urlString.length - 1);
  }

  public static maskEmail(email: string): string {
    let maskEmail = '';
    const prefix = email.substring(0, email.lastIndexOf('@'));
    const postfix = email.substring(email.lastIndexOf('@'));

    for (let i = 0; i < prefix.length; i++) {
      if (
        i === 0 ||
        (i === 1 && prefix.length >= 10) ||
        i === prefix.length - 1 ||
        (i === prefix.length - 2 && prefix.length >= 10)
      ) {
        maskEmail = maskEmail + prefix[i].toString();
      } else {
        maskEmail = maskEmail + '*';
      }
    }
    maskEmail = maskEmail + postfix;
    return maskEmail;
  }

  public static decodeBase64(url: string, format: 'image' | 'video') {
    if (format === 'image') {
      return `data:image/jpeg;base64,${url}`;
    } else {
      return `data:video/mp4;base64,${url}`;
    }
  }

  public static formattedPhoneNumber(value: string) {
    const phoneNumber = parsePhoneNumberFromString(value, 'NG');
    if (phoneNumber && isValidPhoneNumber(phoneNumber.number)) {
      const validNumber = phoneNumber.number;
      return validNumber;
    }
    return value;
  }

  public static getPhoneNumberWithoutPlus(value: string) {
    const phoneNumber = value;
    if (phoneNumber) {
      return phoneNumber.replace(/^\+/, ''); // Remove only the plus sign
    }
    return value;
  }

  public static getPhoneNumberWithPlus(rawPhoneNumber: string) {
    if (rawPhoneNumber) {
      // Ensure the number starts with "+"
      const formattedPhone = rawPhoneNumber.startsWith('+') ? rawPhoneNumber : `+${rawPhoneNumber}`;
      return formattedPhone;
    }
    return rawPhoneNumber;
  }

  public static to24HourManual(time12h: string): string {
    const [time, modifier] = time12h.split(' ');

    let [hours, minutes] = time.split(':').map(Number);

    if (modifier === 'PM' && hours < 12) {
      hours += 12;
    }
    if (modifier === 'AM' && hours === 12) {
      hours = 0;
    }

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }

  public static to24HourManualWithSeconds(time12h: string): string {
    const [time, modifier] = time12h.trim().split(' ');
    let [hours, minutes] = time.split(':').map(Number);

    if (modifier.toUpperCase() === 'PM' && hours < 12) hours += 12;
    if (modifier.toUpperCase() === 'AM' && hours === 12) hours = 0;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`;
  }

  public static hasErrors(error: ApiResponse<any>) {
    return (
      error.hasOwnProperty('errors') &&
      error['errors'] &&
      error['errors'].length > 0 &&
      error['errors'][0].message
    );
  }

  public static getErrorMessage(
    error: ApiResponse<any>,
    defaultMessage: string = 'Unable to complete request.',
  ): string {
    if (this.hasErrors(error) && this.isErrorUserFriendly(error.errors[0].message)) {
      return error.errors[0].message || 'An error occured';
    } else if (error?.hasOwnProperty('errors') && error['errors'] && error['errors'].length == 0) {
      return error.message;
    } else {
      return defaultMessage;
    }
  }

  private static isErrorUserFriendly(err: string) {
    const exceptions = ErrorExceptions;
    const hasException = exceptions.filter((ex) => err.toLowerCase().indexOf(ex) !== -1);

    if (hasException && hasException.length > 0) {
      return false;
    } else {
      return true;
    }
  }

  public static isValidString(val: any): boolean {
    return val != null && val !== undefined && val !== 'undefined' && val.toString().length > 0;
  }

  public static isValidStrings(...values: string[]): boolean {
    let isValid = true;
    if (values.length > 0) {
      for (let i = 0; i < values.length; i++) {
        if (!StringHelper.isValidString(values[i])) {
          isValid = false;
          break;
        }
      }
    } else {
      isValid = false;
    }

    return isValid;
  }

  public static encodePermissions(permissions: string[]): string {
    return btoa(permissions.join(',')); // simple + smaller
  }

  public static decodePermissions = (cookieValue: string): string[] | null => {
    if (!cookieValue) return null;

    const [value, signature] = cookieValue.split('.');
    if (!value || !signature) return null;

    // Verify with current session key
    if (!EncryptionUtils.verify(value, signature)) {
      console.warn('Invalid signature: possible tampering or rotated key mismatch');
      return null;
    }

    return atob(value).split(',');
  };

  public static hasNoNullValues(obj: Record<string, any>, allowedFields?: string[]): boolean {
    if (!obj) return false;

    return Object.entries(obj).every(
      ([key, value]) =>
        (value !== null && value !== undefined && value !== '') ||
        (allowedFields && allowedFields.includes(key)),
    );
  }

  public static isObjectEmptyOrNull(obj: Record<string, any>): boolean {
    return Object.values(obj).every((value) => value === '' || value === null);
  }

  public static sortByKey = <T extends { [key: string]: any }>(arr: T[], key: keyof T): T[] => {
    return [...arr].sort((a, b) => a[key].localeCompare(b[key]));
  };

  public static randomStrings() {
    let result = '';
    let characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let charactersLength = characters.length;
    for (let i = 0; i < 8; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }

  /**
   * This enhances the supplied object with methods in this class. This enables you to use
   * the methods in your component's html without referencing the StringHelper.
   * @param obj Object to be decorated, expecting a component.
   */
  public static decorate(obj: any) {
    const methodKeys = Object.keys(this);
    methodKeys.forEach((method) => {
      if (method !== 'decorate' && !obj.hasOwnProperty(method)) {
        obj[method] = this[method as keyof Object];
      }
    });
  }

  public static formatConcatenatedString(concatString: string): string {
    let formattedString = '';
    if (concatString) {
      concatString.split('_').forEach((word) => {
        const lowerCaseString: string = word.toLowerCase();
        formattedString += lowerCaseString.charAt(0).toUpperCase() + lowerCaseString.slice(1) + ' ';
      });
    }
    return formattedString;
  }
  public static fetchTypeByValue(sortData: any, value: string) {
    const data = sortData.filter((e: any) => {
      return e.name == value;
    });
    return data[0];
  }

  public static toTitleCase(str: string): string {
    if (str) {
      return str
        .toLowerCase()
        .split(' ')
        .map(function (word) {
          return word.charAt(0).toUpperCase() + word.slice(1);
        })
        .join(' ');
    }
    return str;
  }

  public static decodeJWT(token: string) {
    const base64Url = token.split('.')[1];
    if (base64Url) {
      const base64 = base64Url.replace('-', '+').replace('_', '/');
      return JSON.parse(window.atob(base64));
    } else {
      return undefined;
    }
  }

  public static queryStringToJSON(qs: string) {
    qs = qs || location.search.slice(1);

    var pairs = qs.split('&');
    var result: any = {};
    pairs.forEach(function (p) {
      var pair = p.split('=');
      var key = pair[0];
      var value = decodeURIComponent(pair[1] || '');

      if (result[key]) {
        if (Object.prototype.toString.call(result[key]) === '[object Array]') {
          result[key].push(value);
        } else {
          result[key] = [result[key], value];
        }
      } else {
        result[key] = value;
      }
    });

    return JSON.parse(JSON.stringify(result));
  }

  public static removeUnderScore(value: string) {
    if (value) {
      return value.replace(/_/gi, ' ');
    }
    return value;
  }

  public static getArrayValues(convtoArr: Array<any>, index: number) {
    if (typeof convtoArr == 'object') {
      convtoArr = Object.entries(convtoArr);
    }
    const dataArr: any = [];
    convtoArr.forEach((a, i) => {
      if (i < convtoArr.length - 1) {
        dataArr.push(a[index]);
      }
    });
    return dataArr;
  }

  public static hexToRGB(hex: string): string {
    // Remove the # if it exists
    hex = hex.replace(/^#/, '');

    // Convert shorthand hex to full form
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((char) => char + char)
        .join('');
    }

    const bigint = parseInt(hex, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;

    return `${r}, ${g}, ${b}`; // "80, 38, 251"
  }

  public static unmask(value: string): string {
    return value.replace(/[^\d]/g, '');
  }

  public static mask(value: string, limit: number, separator: string): string {
    let output = [];
    for (let i = 0; i < value.length; i++) {
      if (i !== 0 && i % limit === 0) {
        output.push(separator);
      }
      output.push(value[i]);
    }
    return output.join('');
  }

  public static getDeviceType() {
    let userAgent = navigator.userAgent;

    if (/Mobi|Android/i.test(userAgent)) {
      return 'Mobile';
    }
    return 'Desktop';
  }

  public static isObjectEmpty(obj: object): boolean {
    return Object.keys(obj).length === 0 && obj.constructor === Object;
  }

  public static minimumAge(age: number) {
    const userBirthdate = new Date();
    const yearsAgo = new Date(
      userBirthdate.getFullYear() - age,
      userBirthdate.getMonth(),
      userBirthdate.getDate(),
    );
    return yearsAgo;
  }

  /**
   * It removes empty properties from an object
   * @param obj - The object to remove empty properties from.
   * @param {string[]} keys - The keys to check for empty values. If not provided, all keys will be
   * checked.
   * @param [removeNestedProperty=true] - If true, it will remove the nested properties as well.
   */
  /**
   * Reverses the HTML-entity encoding the API applies to every stored string
   * (e.g. "Fees &amp; charges" -> "Fees & charges"). Safe for anything rendered
   * through Angular interpolation, which escapes again on output.
   */
  public static decodeHtmlEntities(value: string | null | undefined): string {
    if (!value || value.indexOf('&') === -1) {
      return value ?? '';
    }
    const named: Record<string, string> = {
      amp: '&',
      lt: '<',
      gt: '>',
      quot: '"',
      apos: "'",
      nbsp: '\u00a0',
    };
    let decoded = value;
    // Loop so values that were encoded more than once (&amp;amp;) fully decode.
    for (let i = 0; i < 3 && decoded.indexOf('&') !== -1; i++) {
      const next = decoded.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
        if (entity[0] === '#') {
          const code =
            entity[1] === 'x' || entity[1] === 'X'
              ? parseInt(entity.slice(2), 16)
              : parseInt(entity.slice(1), 10);
          return Number.isFinite(code) ? String.fromCodePoint(code) : match;
        }
        return named[entity.toLowerCase()] ?? match;
      });
      if (next === decoded) {
        break;
      }
      decoded = next;
    }
    return decoded;
  }

  public static removeEmptyProperties(
    obj: Record<string, any>,
    keys: string[] = [],
    removeNestedProperty = true,
  ) {
    const objClone = JSON.parse(JSON.stringify(obj));
    keys = keys.length > 0 ? keys : Object.keys(objClone);

    for (const k of keys) {
      if (Array.isArray(objClone[k])) continue;

      const value = objClone[k];

      // Remove null, undefined, empty string, and 0.
      // Keep false.
      if (value === null || value === undefined || value === '' || value === 0) {
        delete objClone[k];
        continue;
      }

      if (typeof objClone[k] === 'object') {
        if (removeNestedProperty) {
          objClone[k] = StringHelper.removeEmptyProperties(objClone[k], Object.keys(objClone[k]));
        }

        if (JSON.stringify(objClone[k]) === JSON.stringify({})) {
          delete objClone[k];
        }
      }
    }

    return objClone;
  }

  public static isEmptyObject(obj: Record<string, unknown>): boolean {
    return Object.values(obj).every(
      (value) => value === null || value === undefined || value === '',
    );
  }

  /**
   * Converts an object property name from camelCase to a human-readable label.
   *
   * Examples:
   * - firstName -> First Name
   * - lastName -> Last Name
   * - roleId -> Role Id
   * - backofficeUserId -> Backoffice User Id
   *
   * @param key - The object property name to format.
   * @returns A formatted label suitable for display in the UI.
   */

  public static formatLabel(key: string): string {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  }
}

export const ErrorExceptions = [
  'exception',
  'null',
  'springboot',
  'exceptions',
  'resultset',
  'sql',
  'hibernate',
];

import { effect, signal, Signal } from '@angular/core';
import { AbstractControl, UntypedFormGroup } from '@angular/forms';

export class FormHelper {
  /**
   * It takes a string, removes all commas from it, and returns the result
   * @param {string} value - The value to be formatted.
   * @returns a string with all commas removed.
   */
  static removeComma(value: string) {
    if (value) {
      return value.replace(/,/g, '');
    }
    return value;
  }

  /**
   * It takes a number, converts it to an integer, multiplies it by 100, and returns the result as a
   * string
   * @param n - The amount to be converted to kobo.
   * @returns the value of the parameter n multiplied by 100.
   */
  static convertToKobo(n: string): string {
    return String(parseInt(this.removeComma(n)) * 100);
  }

  /**
   * It takes a number and adds a comma to the nearest thousand
   * @param value - the value to be formatted
   * @returns the value with a comma added to the nearest thousand.
   */
  static addDelimiter(value: string): string {
    const currentValue = value.split(',').join('');
    const withLeadingZeros = currentValue.replace(/^0+/, '');
    const newValue = withLeadingZeros.replace(/\B(?=(\d{3})+(?!\d))/g, ','); // This should remove leading zeros as well as non-numeric characters

    return newValue;
  }

  /**
   * It removes empty properties from an object
   * @param obj - The object to remove empty properties from.
   * @param {string[]} keys - The keys to check for empty values. If not provided, all keys will be
   * checked.
   * @param [removeNestedProperty=true] - If true, it will remove the nested properties as well.
   */
  static removeEmptyProperties(
    obj: Record<string, any>,
    keys: string[] = [],
    removeNestedProperty = true,
  ) {
    const objClone = JSON.parse(JSON.stringify(obj));
    keys = keys.length > 0 ? keys : Object.keys(objClone);
    for (const k of keys) {
      if (Array.isArray(objClone[k])) continue;
      const value = objClone[k];
      if (!(value || value === 0 || value === false) || value === '') delete objClone[k];
      if (typeof objClone[k] === 'object') {
        if (removeNestedProperty)
          objClone[k] = FormHelper.removeEmptyProperties(objClone[k], Object.keys(objClone[k]));
        if (JSON.stringify(objClone[k]) === JSON.stringify({})) delete objClone[k];
      }
    }
    return objClone;
  }

  /**
   * It removes specified controls from a form group
   * @param formGroup - The fromGroup to remove form controls from.
   * @param {string[]} controlNames - The keys to check for removal.
   */
  static removeFormControls(formGroup: UntypedFormGroup, controlNames: string[] = []) {
    controlNames.forEach((e) => {
      formGroup.removeControl(e);
    });
  }

  /**
   * It resets all form controls except the specified one
   * @param formGroup - The fromGroup to reset.
   * @param {string} controlNameToExclude - The name of the control to exclude from being reset.
   */
  static resetFormControlsExceptOne(
    formGroup: UntypedFormGroup,
    controlNameToExclude: string,
  ): void {
    Object.keys(formGroup.controls).forEach((controlName) => {
      if (controlName !== controlNameToExclude) {
        const control: AbstractControl | null = formGroup.get(controlName);
        if (control) {
          control.reset();
        }
      }
    });
  }

  /**
   * It sets formcontrol values to minor
   * @param formGroup - The fromGroup where the formcontrol is present.
   * @param {string[]} controlNames - The keys to set to Minor. - The name of the control to set to Minor.
   */
  static setFormValuesToMinor(formGroup: UntypedFormGroup, controlNames: string[]): void {
    controlNames.forEach((controlName) => {
      const control = formGroup.get(controlName);
      if (control instanceof AbstractControl) {
        const value = control.value * 100;
        control.setValue(value);
      }
    });
  }

  /**
   * It sets object values to minor (multiplies them by 100)
   * @param obj - The object to where the property is present.
   * @param {string[]} keys - The keys to set to Minor. - The name of the field to set to Minor.
   * @returns The modified object with values multiplied by 100.
   */
  static setValuesToMinor(obj: any, keys: string[] = []) {
    const newObj = { ...obj }; // Create a copy of the original object

    keys.forEach((key) => {
      if (newObj.hasOwnProperty(key)) {
        newObj[key] *= 100; // Multiply the value by 100
      }
    });

    return newObj; // Return the modified object
  }

  /**
   * It debounces search inputs so that the search doesn't happen with each keystroke
   * @param sourceSignal - The signal holding the value of what's being searched.
   * @param {number} debounceTimeInMs - The number of waiting time before the search commences.
   * @returns The debounced signal value.
   */
  static debouncedSignal<T>(input: Signal<T>, timeOutMs = 0): Signal<T> {
    const debounceSignal = signal(input());
    effect(
      () => {
        const value = input();
        const timeout = setTimeout(() => {
          debounceSignal.set(value);
        }, timeOutMs);
        return () => {
          clearTimeout(timeout);
        };
      },
      { allowSignalWrites: true },
    );
    return debounceSignal;
  }
}

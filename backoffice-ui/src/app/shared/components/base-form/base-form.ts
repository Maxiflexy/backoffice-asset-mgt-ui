import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule, UntypedFormControl, UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-base-form',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule
  ],
  template: ''
})
export class BaseFormComponent{

  form!: UntypedFormGroup

  constructor() { }

  /**
   * It returns the form control with the given name
   * @param {string} control - string - The name of the control you want to get.
   * @returns The form control with the name of the control passed in.
   */
   getControl(control: string): UntypedFormControl {
    return this.form.get(control) as UntypedFormControl;
  }

}

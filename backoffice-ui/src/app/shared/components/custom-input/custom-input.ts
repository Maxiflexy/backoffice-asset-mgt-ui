import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  forwardRef,
  HostListener,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import {
  ControlValueAccessor,
  FormControl,
  FormsModule,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { NgxMatTimepickerModule } from 'ngx-mat-timepicker';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { DomSanitizer } from '@angular/platform-browser';
import { MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { NumberOnlyInputDirective } from '../../directives/number-only-input.directive';
import { CurrencyDirective } from '../../directives/currency.directive';
import { MatRadioChange, MatRadioModule } from '@angular/material/radio';
import moment from 'moment';
import { NgxMaterialIntlTelInputComponent } from 'ngx-material-intl-tel-input';



@Component({
  selector: 'app-custom-input',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatFormFieldModule,
    NgxMatTimepickerModule,
    MatSelectModule,
    MatRadioModule,
    NumberOnlyInputDirective,
    CurrencyDirective,
    NgxMaterialIntlTelInputComponent,
  ],
  templateUrl: './custom-input.html',
  styleUrl: './custom-input.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomInputComponent),
      multi: true,
    },
  ],
})
export class CustomInputComponent implements OnInit, OnChanges, ControlValueAccessor {
  @ViewChild('numberInput', { read: ElementRef }) numberInput!: ElementRef;
  @ViewChild('textInput', { static: false }) inputRef!: ElementRef<HTMLInputElement>;
  @Input() control: FormControl = new FormControl();
  @Input() type: string = 'text';
  @Input() readonly: boolean = false;
  @Input() placeholder = '';
  @Input() extraStyles!: string;
  @Input() minDate?: Date | string;
  @Input() maxDate?: Date | string;
  @Input() maxLength!: number | string | null;
  @Input() minLength?: number;
  @Input() max?: number;
  @Input() min?: number;
  @Input() disable: boolean = false;
  /** Shows a lock icon as a suffix inside the input, instead of a disabled toggle next to the label. */
  @Input() locked: boolean = false;
  @Input() validating: boolean = false;
  @Input() suggestedBanks: any[] = [];
  @Input() selectOptions?: any[] = [];
  @Input() hideSuggestion: boolean = false;
  @Input() label: string = 'name';
  @Input() key!: string;
  /** For type="select" - when set, groups selectOptions into <mat-optgroup> sections by this field. */
  @Input() groupBy?: string;
  @Input() allowHints: boolean = true;
  @Input() currencyCode: string = 'NGN';
  @Input() unit: string = '';
  @Input() multiSelect: boolean = false;
  @Output() onchanges: EventEmitter<any> = new EventEmitter<any>();
  @Output() onblur: EventEmitter<any> = new EventEmitter<any>();
  @Output() onfocus: EventEmitter<any> = new EventEmitter<any>();
  @Output() selectedBank: EventEmitter<any> = new EventEmitter<any>();
  currentBank: any;
  public _value: any = '';
  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};
  public showPassword: boolean = false;
  public showPasswordHints: boolean = false;
  public uploadFile: any;

  constructor(
    private iconRegistry: MatIconRegistry,
    private sanitizer: DomSanitizer,
    private el: ElementRef,
  ) {}

  ngOnInit(): void {
    this.iconRegistry.addSvgIcon(
      'calendar',
      this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/calendar.svg'),
    );
    this.iconRegistry.addSvgIcon(
      'input-lock',
      this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/input-lock.svg'),
    );
  }

  ngOnChanges(changes: SimpleChanges): void {}

  /** For type="select" with [groupBy] set - selectOptions grouped into { group, options } buckets. */
  get groupedSelectOptions(): { group: string; options: any[] }[] {
    if (!this.groupBy || !this.selectOptions) {
      return [];
    }

    const groups = new Map<string, any[]>();
    for (const option of this.selectOptions) {
      const group = option?.[this.groupBy!] ?? 'Other';
      if (!groups.has(group)) {
        groups.set(group, []);
      }
      groups.get(group)!.push(option);
    }

    return Array.from(groups.entries()).map(([group, options]) => ({ group, options }));
  }

  removeUnderScore(value: string) {
    return value.replace(/_/gi, ' ');
  }

  selectSuggestedBank(value: any) {
    this.currentBank = value;
    this.selectedBank.emit(value);
  }

  writeValue(value: any): void {
    if (value !== undefined) {
      this._value = value;
      this.onChange(this._value);
    }
  }

  onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this._value = value;
    this.onChange(value);
    this.control.setValue(value);
  }

  changeEvent(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this._value = value;
    this.onChange(value);
    this.onchanges.emit(value);
  }

  numberChangeEvent(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this._value = value;
    if (this.type == 'accountNumber' || this.type == 'meterNumber') {
      if (value.length == this.maxLength) {
        this.numberInput.nativeElement.blur();
      }
    }
    this.onChange(value);
    this.onchanges.emit(value);
  }

  onPhoneNumberInput(value: any) {
    if (!value) return;
    this._value = value;
    this.onChange(this._value);
    this.onchanges.emit(this._value);
  }

  onSelectionChange($event: MatSelectChange) {
    const value = $event.value;
    this._value = value;
    this.onChange(this._value);
    this.onchanges.emit(this._value);
  }

  onRadioChange($event: MatRadioChange) {
    const value = $event.value;
    this._value = value;
    this.onChange(this._value);
    this.onchanges.emit(this._value);
  }

  dateChangeEvent($event: MatDatepickerInputEvent<any, any>) {
    const value = moment($event.value).format('YYYY-MM-DD');
    this._value = value;
    this.onChange(this._value);
    this.control.setValue(value);
    this.onchanges.emit(this._value);
  }

  timeChangeEvent($event: string) {
    const value = $event;
    this._value = value;
    this.onChange(value);
    this.onchanges.emit(value);
  }

  focusEvent(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this._value = value;
    this.onChange(this._value);
    this.onfocus.emit(this._value);
  }

  blurEvent(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this._value = value;
    this.onChange(this._value);
    this.onblur.emit(this._value);
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.disable = isDisabled;
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pastedText = event.clipboardData?.getData('text') || '';
    this._value = pastedText.trim(); // Sanitize if needed
    this.onChange(this._value);
    this.onTouched();
    const inputEl = this.el.nativeElement.querySelector('input');
    const textareaEl = this.el.nativeElement.querySelector('textarea');

    if (inputEl) {
      inputEl.value = this._value;
    } else if (textareaEl) {
      textareaEl.value = this._value;
    }

    this.control.setValue(this._value);
    this.control.updateValueAndValidity();
  }

  toggleType() {
    this.showPassword = !this.showPassword;
  }
  get passwordCapitalCaseError(): boolean {
    return this.control.hasError('hasCapitalCase');
  }
  get passwordNumberError(): boolean {
    return this.control.hasError('hasNumber');
  }
  get passwordLowerCaseError(): boolean {
    return this.control.hasError('hasLowerCase');
  }
  get passwordSpecialCharactersError(): boolean {
    return this.control.hasError('hasSpecialCharacters');
  }
  get passwordLengthError() {
    return this.control.hasError('minlength');
  }
  get passwordRequiredError(): boolean {
    return this.control.hasError('required');
  }
  get passwordCommonError(): boolean {
    return this.control.hasError('commonPassword');
  }
  get nativeInput(): HTMLInputElement {
    return this.inputRef.nativeElement;
  }

  get PasswordStrength() {
    if (!this.control) return '';

    if (this.control.invalid && this.control.dirty) return 'Weak';
    if (this.control.valid && this.control.value?.length === 12) return 'Medium';
    if (this.control.valid && this.control.value?.length > 12) return 'Good';
    return '';
  }
}

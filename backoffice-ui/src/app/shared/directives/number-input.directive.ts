import { Directive, HostListener, ElementRef } from '@angular/core';

@Directive({
  selector: '[appNumberInput]',
  standalone: true
})
export class NumberInputDirective {
  constructor(private el: ElementRef) {}

  // @HostListener('focusin', ['$event'])
  // onFocusIn(event: FocusEvent): void {
  //   this.el.nativeElement.value = this.el.nativeElement.value.replace('%', '').trim();
  // }

  @HostListener('focusout', ['$event'])
  onFocusOut(event: FocusEvent): void {
    let inputValue = this.el.nativeElement.value;
    
    if (!/^[0-9.]*$/.test(inputValue)) {
      inputValue = inputValue.replaceAll(/[^0-9.]/g, '').trim();
    }

    // if (inputValue.length > 0) {
    //   this.el.nativeElement.value = inputValue + '%';
    // } else {
    //   this.el.nativeElement.value = '0%';
    // }
  }

  @HostListener('keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    const inputValue = this.el.nativeElement.value;

    // Prevent non-numeric and disallowed characters
    if (event.key !== 'Backspace' && (event.key < '0' || event.key > '9' || event.key === '.' || event.key === '-')) {
      event.preventDefault();
    }

    // Remove leading zeros and non-numeric characters
    const newValue = inputValue.replace(/^0+/, '').replace(/[^0-9.]/g, '');
    this.el.nativeElement.value = newValue;

    const maxLength = this.el.nativeElement.maxLength;
    const max = parseFloat(this.el.nativeElement.max); // Parse max as a number
    const parsedValue = parseFloat(newValue); // Parse the newValue as a number
  
    if (!isNaN(max) && !isNaN(parsedValue) && parsedValue > max) {
      // If max is a valid number and parsedValue is greater than max, truncate the value
      this.el.nativeElement.value = max.toString();
    } else if (newValue.length > maxLength) {
      // If the value length exceeds maxLength, truncate the value
      this.el.nativeElement.value = newValue.slice(0, maxLength);
    }
  }
}

import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[numbersOnly]',
  standalone: true,
})
export class NumberOnlyInputDirective {
  constructor(private el: ElementRef<HTMLInputElement>) {}

  @HostListener('input', ['$event'])
  onInput(event: Event) {
    const input = event.target as HTMLInputElement;

    // Remove everything except digits and decimal point
    let value = input.value.replace(/[^\d.]/g, '');

    // Allow only one decimal point
    const parts = value.split('.');
    const integerPart = parts[0];
    const decimalPart = parts.slice(1).join('');

    // Add commas to the integer part
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    // Keep decimal part if one was entered
    input.value = parts.length > 1 ? `${formattedInteger}.${decimalPart}` : formattedInteger;
  }
}

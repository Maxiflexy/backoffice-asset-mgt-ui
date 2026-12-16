import { Directive, ElementRef, HostListener, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appCurrency]',
  standalone: true,
})
export class CurrencyDirective {
  private regex: RegExp = new RegExp(/^\d+\.?\d{0,2}$/g);
  private specialKeys: Array<string> = [
    'Backspace',
    'Tab',
    'End',
    'Home',
    'ArrowLeft',
    'ArrowRight',
    'Delete',
  ];

  constructor(private el: ElementRef<HTMLInputElement>) {}

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    const formattedValue = this.formatCurrency(value);
    this.el.nativeElement.value = formattedValue;
  }

  private formatCurrency(value: string): string {
    // Remove non-digit characters
    const numericValue = value.replace(/[^0-9.]/g, '');

    // Split into integer and decimal parts
    const [integerPart, decimalPart] = numericValue.split('.');

    // Format the integer part with commas
    let formattedValue = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    // Combine with decimal part if it exists
    if (decimalPart !== undefined) {
      formattedValue += '.' + decimalPart;
    }

    return formattedValue;
  }
}

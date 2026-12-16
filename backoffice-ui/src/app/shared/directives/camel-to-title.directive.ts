import { Directive, ElementRef, Input, OnChanges } from '@angular/core';

@Directive({
  selector: '[camelToTitle]',
  standalone: true
})
export class CamelToTitleDirective implements OnChanges {
  @Input('camelToTitle') camelCase!: string;

  constructor(private el: ElementRef) { }

  ngOnChanges(): void {
    if (this.camelCase) {
      const titleCase = this.convertToTitleCase(this.camelCase);
      this.el.nativeElement.innerText = titleCase;
    }
  }

  private convertToTitleCase(str: string): string {
    // Insert space before uppercase letters and handle multiple consecutive uppercase letters
    const spaced = str.replace(/([a-z])([A-Z])/g, '$1 $2')
                      .replace(/([A-Z]{2,})([A-Z][a-z])/g, '$1 $2');
    // Capitalize the first letter of each word
    return spaced
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
}

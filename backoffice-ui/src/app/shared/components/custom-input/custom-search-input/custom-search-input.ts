import { Component, effect, EventEmitter, Input, OnInit, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { FormHelper } from '../../../../core/helpers/form-helpers';

@Component({
  selector: 'app-custom-search-input',
  standalone: true,
  imports: [FormsModule, MatIconModule],
  templateUrl: './custom-search-input.html',
  styleUrls: ['./custom-search-input.scss'],
})
export class CustomSearchInputComponent implements OnInit {
  @Input({ required: true }) searchPlaceholder!: string;
  @Input() extraStyles = '';
  @Output() newItemEvent: EventEmitter<string> = new EventEmitter<string>();
  searchTerm = signal('');
  debounceSearchValue = FormHelper.debouncedSignal(this.searchTerm, 500);

  constructor(
    private iconRegistry: MatIconRegistry,
    private sanitizer: DomSanitizer,
  ) {
    this.iconRegistry.addSvgIcon(
      'search',
      this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/search.svg'),
    );

    effect(() => {
      this.search(this.debounceSearchValue());
    });
  }

  ngOnInit(): void {}

  private search(value: string): void {
    if (!value) return;

    const query = value.toLowerCase();
    this.newItemEvent.emit(query);
  }
}

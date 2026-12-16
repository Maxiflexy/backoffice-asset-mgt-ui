import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { map, Observable, startWith } from 'rxjs';

@Component({
  selector: 'app-custom-multi-select-input',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatAutocompleteModule,
  ],
  templateUrl: './custom-multi-select-input.html',
  styleUrls: ['./custom-multi-select-input.scss'],
})
export class CustomMultiSelectInputComponent implements OnInit {
  @Input({ required: true }) options: any[] = []; // options
  @Input() placeholder: string = '';
  search = new FormControl(''); // Form control for autocomplete
  filteredOptions!: Observable<any[]>;
  @Input() key!: string;
  @Input() extraStyles: string = '';

  @Output() selectionChange = new EventEmitter<any[]>(); // Emit selection changes

  @Input() selectedOptions: any[] = []; // Stores selected options

  ngOnInit(): void {
    this.filteredOptions = this.search.valueChanges.pipe(
      startWith(''),
      map((value) => {
        const name = typeof value === 'string' ? value : value?.[this.key];
        return name ? this._filter(name as string) : this.options.slice();
      }),
    );
  }

  onSelect(role: any): void {
    if (!this.selectedOptions.includes(role)) {
      this.selectedOptions = [...this.selectedOptions];
      this.selectedOptions.push(role);
      this.selectionChange.emit(this.selectedOptions);
    }
    this.search.setValue(''); // Clear input after selection
  }

  removeFromSelection(role: any): void {
    this.selectedOptions = this.selectedOptions.filter((r) => r !== role);
    this.selectionChange.emit(this.selectedOptions);
  }

  displayFn(user: any): string {
    return user && user?.[this.key] ? user?.[this.key] : '';
  }

  private _filter(name: string): any[] {
    const filterValue = name.toLowerCase();

    return this.options.filter((option) => {
      const optionKey = option[this.key] ? option[this.key] : option;
      return optionKey.toLowerCase().includes(filterValue);
    });
  }
}

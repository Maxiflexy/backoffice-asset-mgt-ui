import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-custom-button',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './custom-button.html',
  styleUrl: './custom-button.scss',
})
export class CustomButtonComponent implements OnInit {
  @Input() text: string = '';
  @Input() icon!: string | null;
  @Input() width: string = '100%';
  @Input() extraStyles?: string;
  @Input() type: 'button' | 'submit' | 'reset' = 'submit';
  @Input() disabled: boolean | null = false;
  @Input() loading: boolean | null = false;
  @Input() textColor = '';
  @Input() theme: string = 'theme-fill';

  @Output() btnClicked: EventEmitter<void> = new EventEmitter<void>();

  constructor() {}

  ngOnInit(): void {}

  /**
   * When the button is clicked, emit the btnClicked event
   * This event emitter should be handled only when the button type != 'submit'
   * @returns void
   */
  onButtonClicked() {
    this.btnClicked.emit();
  }
}

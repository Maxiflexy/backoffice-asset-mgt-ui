import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-custom-back-button',
  standalone: true,
  imports: [MatIconModule, CommonModule],
  templateUrl: './custom-back-button.html',
  styleUrl: './custom-back-button.scss',
})
export class CustomBackButtonComponent {
  @Input() data: string[] = [];
  goBack() {
    history.back();
  }
}

import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import Clipify from 'clipify';

const clipboard = new Clipify();

@Component({
  selector: 'app-secret-code-field',
  imports: [CommonModule, MatIconModule],
  templateUrl: './secret-code-field.html',
})
export class SecretCodeField {
  @Input() value = '';

  copied = signal(false);
  private copiedTimer?: ReturnType<typeof setTimeout>;

  async copy(): Promise<void> {
    if (!this.value) return;
    try {
      await clipboard.copy({ text: this.value, key: '2fa-secret' });
      this.copied.set(true);
      clearTimeout(this.copiedTimer);
      this.copiedTimer = setTimeout(() => this.copied.set(false), 1500);
    } catch {
      // clipboard unavailable
    }
  }
}

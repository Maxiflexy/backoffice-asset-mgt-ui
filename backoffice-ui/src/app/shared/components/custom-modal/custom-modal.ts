import { Component, inject, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogClose } from '@angular/material/dialog';

@Component({
  selector: 'app-custom-modal',
  imports: [MatIconModule, MatDialogClose],
  templateUrl: './custom-modal.html',
  styleUrls: ['./custom-modal.scss'],
})
export class CustomModalComponent {
  @Input({ required: true }) heading!: string;
}

import { Component, Inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarRef, MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';

/**
 * @title Snack-bar with a custom component
 */
@Component({
  selector: 'snack-bar-component',
  standalone: true,
  imports: [MatIconModule],
  template: `<div class="snack-content">
    <div class="flex items-center gap-x-3">
      <div
        class="grid place-content-center rounded-full p-1"
        [class]="data.type == 'error' ? 'bg-danger' : 'bg-[#005C4C]'"
      >
        <mat-icon class="!w-4 !h-4 text-[16px] font-bold text-[#E0FFFA]">{{
          data.type == 'error' ? 'priority_high' : 'done'
        }}</mat-icon>
      </div>
      <span>{{ data.message }}</span>
    </div>
    <button class="cancel-snack" mat-fab (click)="snackBarRef.dismiss()">
      <mat-icon>close</mat-icon>
    </button>
  </div>`,
  styles: [
    `
      .snack-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        overflow: hidden;
        font-family: 'Cabin', sans-serif !important;
      }
    `,
  ],
})
export class SnackBarComponent {
  constructor(
    @Inject(MatSnackBarRef) public snackBarRef: MatSnackBarRef<SnackBarComponent>,
    @Inject(MAT_SNACK_BAR_DATA) public data: { message: string; type: string },
  ) {}
}

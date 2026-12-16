import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackBarComponent } from '../ui-elements/snackbar/snackbar';

@Injectable({ providedIn: 'root' })
export class SnackBarService {
  private snackBar = inject(MatSnackBar);

  readonly duration = 4000;

  openSnackBar(message: string, panelClass: string) {
    const snack_type = panelClass.split('-')[0];
    this.snackBar.openFromComponent(SnackBarComponent, {
      data: {
        message: message,
        type: snack_type,
      },
      duration: this.duration,
      verticalPosition: 'top',
      horizontalPosition: 'center',
      panelClass: [panelClass],
    });
  }
}

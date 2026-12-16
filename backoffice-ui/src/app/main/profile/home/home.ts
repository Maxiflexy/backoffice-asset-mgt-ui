import { Component, inject, signal } from '@angular/core';
import { AvatarComponent } from 'ngx-avatars';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthenticationService } from '../../../core/services/authentication.service';
import { SnackBarService } from '../../../shared/services/snackbar.service';
import { StringHelper } from '../../../core/helpers/strings-helper';
import { SNACKBAR_CLASSE } from '../../../core/constants/snackbar.constant';

@Component({
  selector: 'app-home',
  imports: [AvatarComponent, MatIconModule, MatSlideToggleModule, CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly authService = inject(AuthenticationService);
  private readonly router = inject(Router);
  private readonly snackbar = inject(SnackBarService);

  readonly currentUser = this.authService.currentUser;
  readonly twoFaToggleLoading = signal(false);

  get twoFaEnabled(): boolean {
    return this.currentUser()?.isTwoFaEnabled ?? false;
  }

  handleTwoFaToggle(checked: boolean) {
    if (checked) {
      this.router.navigateByUrl('/app/profile/two-factor-auth');
    } else {
      this.twoFaToggleLoading.set(true);
      this.authService.toggle2FA(false).subscribe({
        next: () => {
          this.authService.updateTwoFaStatus(false);
          this.twoFaToggleLoading.set(false);
          this.snackbar.openSnackBar('2FA has been disabled', SNACKBAR_CLASSE.SUCCESS);
        },
        error: (err: any) => {
          this.twoFaToggleLoading.set(false);
          this.snackbar.openSnackBar(StringHelper.getErrorMessage(err), SNACKBAR_CLASSE.ERROR);
        },
      });
    }
  }

  handlePasswordReset() {
    this.router.navigateByUrl('/app/profile/reset-password');
  }
}

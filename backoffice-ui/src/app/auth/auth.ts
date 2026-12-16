import { Component, effect, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from '../shared/services/theme.service';

@Component({
  selector: 'app-auth',
  imports: [RouterOutlet],
  templateUrl: './auth.html',
  styleUrl: './auth.scss',
})
export class Auth {
  clientLogo!: SafeUrl;
  readonly client: string = 'blackcod';
  readonly icons = ['back-arrow'];

  private readonly sanitizer = inject(DomSanitizer);
  private readonly iconRegistry = inject(MatIconRegistry);
  private readonly themeService = inject(ThemeService);

  readonly activeTheme = this.themeService.activeTheme;

  constructor() {
    this.clientLogo = this.sanitizer.bypassSecurityTrustUrl(`assets/icons/${this.client}-logo.svg`);
    this.registerIcons();

    effect(() => {
      const logo = this.activeTheme() === 'light' ? 'blackcod-dark' : 'blackcod';
      this.clientLogo = this.sanitizer.bypassSecurityTrustUrl(`assets/icons/${logo}-logo.svg`);
    });
  }

  private registerIcons() {
    this.icons.forEach((icon) => {
      this.iconRegistry.addSvgIcon(
        icon,
        this.sanitizer.bypassSecurityTrustResourceUrl(`assets/icons/${icon}.svg`),
      );
    });
  }
}

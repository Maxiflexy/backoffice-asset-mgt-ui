import { Component, inject } from '@angular/core';
import { ThemeService, ThemeMode } from '../../services/theme.service';

@Component({
  selector: 'app-theme-toggler',
  imports: [],
  templateUrl: './theme-toggler.html',
  styleUrl: './theme-toggler.scss',
})
export class ThemeToggler {
  private readonly themeService = inject(ThemeService);

  readonly currentTheme = this.themeService.currentTheme;

  setTheme(theme: ThemeMode) {
    this.themeService.setTheme(theme);
  }
}

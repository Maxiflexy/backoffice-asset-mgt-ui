import { Injectable, computed, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ActiveTheme = 'light' | 'dark';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly STORAGE_KEY = 'theme-preference';

  // User preference
  readonly currentTheme = signal<ThemeMode>('system');

  // System theme
  private readonly mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  private readonly systemDark = signal(this.mediaQuery.matches);

  // Actual active theme
  readonly activeTheme = computed<ActiveTheme>(() => {
    const theme = this.currentTheme();

    if (theme === 'system') {
      return this.systemDark() ? 'dark' : 'light';
    }

    return theme;
  });

  private readonly listener = (event: MediaQueryListEvent) => {
    this.systemDark.set(event.matches);

    if (this.currentTheme() === 'system') {
      this.updateDOM('system');
    }
  };

  constructor() {
    // Load saved preference
    const savedTheme = localStorage.getItem(this.STORAGE_KEY) as ThemeMode | null;
    const initialTheme = savedTheme ?? 'system';

    this.currentTheme.set(initialTheme);
    this.updateDOM(initialTheme);

    // Watch for OS theme changes
    this.mediaQuery.addEventListener('change', this.listener);
  }

  setTheme(theme: ThemeMode): void {
    localStorage.setItem(this.STORAGE_KEY, theme);

    this.currentTheme.set(theme);
    this.updateDOM(theme);
  }

  private updateDOM(theme: ThemeMode): void {
    const isDark = theme === 'dark' || (theme === 'system' && this.systemDark());

    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }
}

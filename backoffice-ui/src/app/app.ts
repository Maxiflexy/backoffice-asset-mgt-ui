import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './shared/services/theme.service';
import { ExportProgress } from './shared/components/export-progress/export-progress';
import { RouteLoader } from './shared/components/route-loader/route-loader';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ExportProgress, RouteLoader],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('backoffice-ui');
  private readonly themeService = inject(ThemeService);
}

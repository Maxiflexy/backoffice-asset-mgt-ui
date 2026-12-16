import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouteLoaderService } from '../../services/route-loader.service';

@Component({
  selector: 'app-route-loader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './route-loader.html',
  styleUrl: './route-loader.scss',
})
export class RouteLoader {
  readonly routeLoaderService = inject(RouteLoaderService);
}

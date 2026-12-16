import { Component, inject } from '@angular/core';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-export-progress',
  standalone: true,
  templateUrl: './export-progress.html',
  styleUrl: './export-progress.scss',
})
export class ExportProgress {
  readonly dataService = inject(DataService);
}

import { Component, inject, OnInit } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-custom-table',
  standalone: true,
  templateUrl: './custom-table.html',
  styleUrls: ['./custom-table.scss'],
})
export class CustomTableComponent {
  icons = [
    {
      name: 'rotate-cw',
      path: 'assets/icons/rotate-cw.svg',
    },
  ];

  private readonly sanitizer = inject(DomSanitizer);
  private readonly iconRegistry = inject(MatIconRegistry);

  constructor() {
    this.icons.forEach((item) =>
      this.iconRegistry.addSvgIcon(
        item.name,
        this.sanitizer.bypassSecurityTrustResourceUrl(item.path),
      ),
    );
  }
}

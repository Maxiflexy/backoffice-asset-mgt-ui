import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterModule } from '@angular/router';

 export interface ITab {
   name: string;
   route: string;
   show: boolean;
 }

@Component({
  selector: 'app-tab-wizard',
  imports: [RouterModule, CommonModule],
  templateUrl: './tab-wizard.html',
  styleUrls: ['./tab-wizard.scss'],
})
export class TabWizardComponent {
  @Input() items: ITab[] = [];
  @Input() tabStyles!: string;
}

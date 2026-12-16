import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-custom-tab',
  imports: [],
  templateUrl: './custom-tab.html',
  styleUrl: './custom-tab.scss',
})
export class CustomTab {
  @Input() title = '';
  active = false;
}

import { AfterContentInit, Component, ContentChildren, Input, QueryList } from '@angular/core';
import { CustomTab } from './custom-tab/custom-tab';

@Component({
  selector: 'app-custom-tabs',
  imports: [],
  templateUrl: './custom-tabs.html',
  styleUrl: './custom-tabs.scss',
})
export class CustomTabs implements AfterContentInit {
  @ContentChildren(CustomTab)
  tabs!: QueryList<CustomTab>;

  ngAfterContentInit() {
    if (this.tabs.length) {
      this.selectTab(this.tabs.first);
    }
  }

  selectTab(selectedTab: CustomTab) {
    this.tabs.forEach((tab) => (tab.active = false));
    selectedTab.active = true;
  }
}

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabWizardComponent } from './tab-wizard';

describe('TabWizardComponent', () => {
  let component: TabWizardComponent;
  let fixture: ComponentFixture<TabWizardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TabWizardComponent],
    });
    fixture = TestBed.createComponent(TabWizardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

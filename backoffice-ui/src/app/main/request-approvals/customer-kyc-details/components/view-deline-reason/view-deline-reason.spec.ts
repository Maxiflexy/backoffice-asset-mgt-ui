import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewDelineReason } from './view-deline-reason';

describe('ViewDelineReason', () => {
  let component: ViewDelineReason;
  let fixture: ComponentFixture<ViewDelineReason>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewDelineReason],
    }).compileComponents();

    fixture = TestBed.createComponent(ViewDelineReason);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

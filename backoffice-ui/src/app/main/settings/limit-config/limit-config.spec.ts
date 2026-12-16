import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LimitConfig } from './limit-config';

describe('LimitConfig', () => {
  let component: LimitConfig;
  let fixture: ComponentFixture<LimitConfig>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LimitConfig],
    }).compileComponents();

    fixture = TestBed.createComponent(LimitConfig);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

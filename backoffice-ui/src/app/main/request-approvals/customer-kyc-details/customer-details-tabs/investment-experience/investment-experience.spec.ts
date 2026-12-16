import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestmentExperience } from './investment-experience';

describe('InvestmentExperience', () => {
  let component: InvestmentExperience;
  let fixture: ComponentFixture<InvestmentExperience>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvestmentExperience],
    }).compileComponents();

    fixture = TestBed.createComponent(InvestmentExperience);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

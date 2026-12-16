import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestmentPurchases } from './investment-purchases';

describe('InvestmentPurchases', () => {
  let component: InvestmentPurchases;
  let fixture: ComponentFixture<InvestmentPurchases>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvestmentPurchases],
    }).compileComponents();

    fixture = TestBed.createComponent(InvestmentPurchases);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

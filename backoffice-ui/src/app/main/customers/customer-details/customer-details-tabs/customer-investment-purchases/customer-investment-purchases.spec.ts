import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerInvestmentPurchases } from './customer-investment-purchases';

describe('CustomerInvestmentPurchases', () => {
  let component: CustomerInvestmentPurchases;
  let fixture: ComponentFixture<CustomerInvestmentPurchases>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerInvestmentPurchases],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomerInvestmentPurchases);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

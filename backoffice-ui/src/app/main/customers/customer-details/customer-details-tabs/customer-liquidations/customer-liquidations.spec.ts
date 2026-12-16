import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerLiquidations } from './customer-liquidations';

describe('CustomerLiquidations', () => {
  let component: CustomerLiquidations;
  let fixture: ComponentFixture<CustomerLiquidations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerLiquidations],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomerLiquidations);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

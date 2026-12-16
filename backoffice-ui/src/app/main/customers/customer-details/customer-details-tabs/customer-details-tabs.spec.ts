import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerDetailsTabs } from './customer-details-tabs';

describe('CustomerDetailsTabs', () => {
  let component: CustomerDetailsTabs;
  let fixture: ComponentFixture<CustomerDetailsTabs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerDetailsTabs],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomerDetailsTabs);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

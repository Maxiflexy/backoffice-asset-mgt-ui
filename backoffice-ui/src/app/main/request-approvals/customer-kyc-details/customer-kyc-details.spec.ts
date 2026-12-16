import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerKycDetails } from './customer-kyc-details';

describe('CustomerKycDetails', () => {
  let component: CustomerKycDetails;
  let fixture: ComponentFixture<CustomerKycDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerKycDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomerKycDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerAuditTrails } from './customer-audit-trails';

describe('CustomerAuditTrails', () => {
  let component: CustomerAuditTrails;
  let fixture: ComponentFixture<CustomerAuditTrails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerAuditTrails],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomerAuditTrails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

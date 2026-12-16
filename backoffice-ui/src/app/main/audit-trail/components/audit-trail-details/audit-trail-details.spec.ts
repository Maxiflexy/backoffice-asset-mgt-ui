import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditTrailDetails } from './audit-trail-details';

describe('AuditTrailDetails', () => {
  let component: AuditTrailDetails;
  let fixture: ComponentFixture<AuditTrailDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditTrailDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(AuditTrailDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

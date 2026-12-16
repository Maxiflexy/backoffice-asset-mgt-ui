import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KycApprovalRequest } from './kyc-approval-request';

describe('KycApprovalRequest', () => {
  let component: KycApprovalRequest;
  let fixture: ComponentFixture<KycApprovalRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KycApprovalRequest],
    }).compileComponents();

    fixture = TestBed.createComponent(KycApprovalRequest);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PendingKycRequest } from './pending-kyc-request';

describe('PendingKycRequest', () => {
  let component: PendingKycRequest;
  let fixture: ComponentFixture<PendingKycRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PendingKycRequest],
    }).compileComponents();

    fixture = TestBed.createComponent(PendingKycRequest);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

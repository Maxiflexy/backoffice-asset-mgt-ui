import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApprovedKycRequest } from './approved-kyc-request';

describe('ApprovedKycRequest', () => {
  let component: ApprovedKycRequest;
  let fixture: ComponentFixture<ApprovedKycRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApprovedKycRequest],
    }).compileComponents();

    fixture = TestBed.createComponent(ApprovedKycRequest);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

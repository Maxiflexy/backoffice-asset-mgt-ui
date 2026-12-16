import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeclinedKycRequest } from './declined-kyc-request';

describe('DeclinedKycRequest', () => {
  let component: DeclinedKycRequest;
  let fixture: ComponentFixture<DeclinedKycRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeclinedKycRequest],
    }).compileComponents();

    fixture = TestBed.createComponent(DeclinedKycRequest);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

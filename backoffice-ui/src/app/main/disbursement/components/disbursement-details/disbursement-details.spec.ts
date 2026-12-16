import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisbursementDetails } from './disbursement-details';

describe('DisbursementDetails', () => {
  let component: DisbursementDetails;
  let fixture: ComponentFixture<DisbursementDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DisbursementDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(DisbursementDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

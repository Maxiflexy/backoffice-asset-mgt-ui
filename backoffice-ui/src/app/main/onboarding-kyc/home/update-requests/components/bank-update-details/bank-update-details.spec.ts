import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankUpdateDetails } from './bank-update-details';

describe('BankUpdateDetails', () => {
  let component: BankUpdateDetails;
  let fixture: ComponentFixture<BankUpdateDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BankUpdateDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(BankUpdateDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

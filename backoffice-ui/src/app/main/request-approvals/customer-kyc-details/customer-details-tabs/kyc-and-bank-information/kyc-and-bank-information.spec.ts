import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KycAndBankInformation } from './kyc-and-bank-information';

describe('KycAndBankInformation', () => {
  let component: KycAndBankInformation;
  let fixture: ComponentFixture<KycAndBankInformation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KycAndBankInformation],
    }).compileComponents();

    fixture = TestBed.createComponent(KycAndBankInformation);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

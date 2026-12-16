import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaxInformation } from './tax-information';

describe('TaxInformation', () => {
  let component: TaxInformation;
  let fixture: ComponentFixture<TaxInformation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaxInformation],
    }).compileComponents();

    fixture = TestBed.createComponent(TaxInformation);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

import { PortfolioDetails } from './portfolio-details';

describe('PortfolioDetails', () => {
  let component: PortfolioDetails;
  let fixture: ComponentFixture<PortfolioDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PortfolioDetails],
      providers: [{ provide: MAT_DIALOG_DATA, useValue: { investment: { id: '1', productName: 'Test Fund', accountBalance: 0 } } }],
    }).compileComponents();

    fixture = TestBed.createComponent(PortfolioDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisbursementTable } from './disbursement-table';

describe('DisbursementTable', () => {
  let component: DisbursementTable;
  let fixture: ComponentFixture<DisbursementTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DisbursementTable],
    }).compileComponents();

    fixture = TestBed.createComponent(DisbursementTable);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

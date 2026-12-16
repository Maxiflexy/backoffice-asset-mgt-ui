import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Liquidations } from './liquidations';

describe('Liquidations', () => {
  let component: Liquidations;
  let fixture: ComponentFixture<Liquidations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Liquidations],
    }).compileComponents();

    fixture = TestBed.createComponent(Liquidations);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

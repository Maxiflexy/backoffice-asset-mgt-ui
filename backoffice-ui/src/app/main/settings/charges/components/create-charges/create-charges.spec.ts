import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateCharges } from './create-charges';

describe('CreateCharges', () => {
  let component: CreateCharges;
  let fixture: ComponentFixture<CreateCharges>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateCharges],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateCharges);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

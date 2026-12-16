import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeclineARequest } from './decline-a-request';

describe('DeclineARequest', () => {
  let component: DeclineARequest;
  let fixture: ComponentFixture<DeclineARequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeclineARequest],
    }).compileComponents();

    fixture = TestBed.createComponent(DeclineARequest);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

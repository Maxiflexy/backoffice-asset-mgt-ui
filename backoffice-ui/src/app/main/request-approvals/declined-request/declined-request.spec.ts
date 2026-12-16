import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeclinedRequest } from './declined-request';

describe('DeclinedRequest', () => {
  let component: DeclinedRequest;
  let fixture: ComponentFixture<DeclinedRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeclinedRequest],
    }).compileComponents();

    fixture = TestBed.createComponent(DeclinedRequest);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

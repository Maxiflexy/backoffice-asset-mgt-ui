import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NextOfKinInformation } from './next-of-kin-information';

describe('NextOfKinInformation', () => {
  let component: NextOfKinInformation;
  let fixture: ComponentFixture<NextOfKinInformation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NextOfKinInformation],
    }).compileComponents();

    fixture = TestBed.createComponent(NextOfKinInformation);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

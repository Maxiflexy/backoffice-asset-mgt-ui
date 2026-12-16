import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmploymentInformation } from './employment-information';

describe('EmploymentInformation', () => {
  let component: EmploymentInformation;
  let fixture: ComponentFixture<EmploymentInformation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmploymentInformation],
    }).compileComponents();

    fixture = TestBed.createComponent(EmploymentInformation);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

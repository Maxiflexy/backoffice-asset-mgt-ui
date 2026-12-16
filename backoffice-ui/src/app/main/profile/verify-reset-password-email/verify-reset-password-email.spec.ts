import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerifyResetPasswordEmail } from './verify-reset-password-email';

describe('VerifyResetPasswordEmail', () => {
  let component: VerifyResetPasswordEmail;
  let fixture: ComponentFixture<VerifyResetPasswordEmail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerifyResetPasswordEmail],
    }).compileComponents();

    fixture = TestBed.createComponent(VerifyResetPasswordEmail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

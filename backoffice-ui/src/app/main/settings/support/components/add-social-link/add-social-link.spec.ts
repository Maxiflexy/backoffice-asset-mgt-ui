import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddSocialLink } from './add-social-link';

describe('AddSocialLink', () => {
  let component: AddSocialLink;
  let fixture: ComponentFixture<AddSocialLink>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddSocialLink],
    }).compileComponents();

    fixture = TestBed.createComponent(AddSocialLink);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

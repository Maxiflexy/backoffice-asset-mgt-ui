import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserGroupDetails } from './user-group-details';

describe('UserGroupDetails', () => {
  let component: UserGroupDetails;
  let fixture: ComponentFixture<UserGroupDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserGroupDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(UserGroupDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

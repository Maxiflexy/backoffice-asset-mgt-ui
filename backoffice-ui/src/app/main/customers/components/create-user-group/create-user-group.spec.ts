import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateUserGroup } from './create-user-group';

describe('CreateUserGroup', () => {
  let component: CreateUserGroup;
  let fixture: ComponentFixture<CreateUserGroup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateUserGroup],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateUserGroup);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupAssigning } from './group-assigning';

describe('GroupAssigning', () => {
  let component: GroupAssigning;
  let fixture: ComponentFixture<GroupAssigning>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroupAssigning],
    }).compileComponents();

    fixture = TestBed.createComponent(GroupAssigning);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

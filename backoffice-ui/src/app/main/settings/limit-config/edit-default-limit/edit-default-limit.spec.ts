import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditDefaultLimit } from './edit-default-limit';

describe('EditDefaultLimit', () => {
  let component: EditDefaultLimit;
  let fixture: ComponentFixture<EditDefaultLimit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditDefaultLimit],
    }).compileComponents();

    fixture = TestBed.createComponent(EditDefaultLimit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

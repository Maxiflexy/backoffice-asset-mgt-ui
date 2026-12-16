import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomMultiSelectInputComponent } from './custom-multi-select-input';

describe('CustomMultiSelectInputComponent', () => {
  let component: CustomMultiSelectInputComponent;
  let fixture: ComponentFixture<CustomMultiSelectInputComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CustomMultiSelectInputComponent],
    });
    fixture = TestBed.createComponent(CustomMultiSelectInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomersGroupAssigning } from './customers-group-assigning';

describe('CustomersGroupAssigning', () => {
  let component: CustomersGroupAssigning;
  let fixture: ComponentFixture<CustomersGroupAssigning>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomersGroupAssigning],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomersGroupAssigning);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

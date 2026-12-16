import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

import { EmergencyDetails } from './emergency-details';

describe('EmergencyDetails', () => {
  let component: EmergencyDetails;
  let fixture: ComponentFixture<EmergencyDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmergencyDetails],
      providers: [{ provide: MAT_DIALOG_DATA, useValue: { contact: { contactName: 'Jane Doe' } } }],
    }).compileComponents();

    fixture = TestBed.createComponent(EmergencyDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

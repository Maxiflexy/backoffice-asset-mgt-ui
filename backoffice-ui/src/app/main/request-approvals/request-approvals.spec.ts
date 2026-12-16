import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequestApprovals } from './request-approvals';

describe('RequestApprovals', () => {
  let component: RequestApprovals;
  let fixture: ComponentFixture<RequestApprovals>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RequestApprovals],
    }).compileComponents();

    fixture = TestBed.createComponent(RequestApprovals);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

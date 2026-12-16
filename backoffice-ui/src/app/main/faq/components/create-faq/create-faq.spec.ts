import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateFaq } from './create-faq';

describe('CreateFaq', () => {
  let component: CreateFaq;
  let fixture: ComponentFixture<CreateFaq>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateFaq],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateFaq);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

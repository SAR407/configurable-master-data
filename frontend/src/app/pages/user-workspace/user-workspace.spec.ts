import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserWorkspace } from './user-workspace';

describe('UserWorkspace', () => {
  let component: UserWorkspace;
  let fixture: ComponentFixture<UserWorkspace>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserWorkspace],
    }).compileComponents();

    fixture = TestBed.createComponent(UserWorkspace);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

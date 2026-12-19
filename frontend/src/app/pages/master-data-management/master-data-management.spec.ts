import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MasterDataManagement } from './master-data-management';

describe('MasterDataManagement', () => {
  let component: MasterDataManagement;
  let fixture: ComponentFixture<MasterDataManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MasterDataManagement],
    }).compileComponents();

    fixture = TestBed.createComponent(MasterDataManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

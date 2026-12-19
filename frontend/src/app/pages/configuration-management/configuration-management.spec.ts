import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigurationManagement } from './configuration-management';

describe('ConfigurationManagement', () => {
  let component: ConfigurationManagement;
  let fixture: ComponentFixture<ConfigurationManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfigurationManagement],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfigurationManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

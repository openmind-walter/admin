import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettleModalComponent } from './sb-settle-modal.component';

describe('SettleModalComponent', () => {
  let component: SettleModalComponent;
  let fixture: ComponentFixture<SettleModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettleModalComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(SettleModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

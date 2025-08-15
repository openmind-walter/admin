import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SbUnsettledMarketsComponent } from './sb-unsettled-markets.component';

describe('SbUnsettledMarketsComponent', () => {
  let component: SbUnsettledMarketsComponent;
  let fixture: ComponentFixture<SbUnsettledMarketsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SbUnsettledMarketsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SbUnsettledMarketsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

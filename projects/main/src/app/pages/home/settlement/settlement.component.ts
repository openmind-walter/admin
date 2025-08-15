import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatTab } from '@angular/material/tabs';
import { MaterialModule } from '../../../material.module';
import { ResettlementComponent } from '../resettlement/resettlement.component';
import { SbUnsettledMarketsComponent } from './sb-unsettled-markets/sb-unsettled-markets.component';

@Component({
  selector: 'app-settlement',
  standalone: true,

  imports: [
    MatTab,
    MaterialModule,
    CommonModule,  
    ResettlementComponent,
    SbUnsettledMarketsComponent 
  ],
  templateUrl: './settlement.component.html',
  styleUrl: './settlement.component.scss'
})
export class SettlementComponent {

}

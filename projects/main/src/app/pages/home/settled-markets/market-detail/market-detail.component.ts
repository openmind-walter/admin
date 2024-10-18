import { Component, Input, OnInit } from '@angular/core';
import { MaterialModule } from '../../../../material.module';
import { CommonModule } from '@angular/common';
import { MarketDetail } from '../settled-markets.component';


@Component({
    selector: 'market-detail',
    standalone: true,
    imports:[ MaterialModule, CommonModule],
    templateUrl: './market-detail.component.html',
  })
export class MarketDetailComponent {

    @Input() data: MarketDetail[];

    displayedColumns: string[] = ['username', 'selection_name','average_odds', 'stake', 'side', 'pnl', 'total_risk', 'total_pnl'];

    exportTable() {

    }

  get backSubtotal() {
    return this.data
      .filter((item) => item.SIDE === "BACK")
      .reduce((acc, item) => acc + this.safeParseFloat(item.PNL), 0);
  }

  get laySubtotal() {
    return this.data
      .filter((item) => item.SIDE === "LAY")
      .reduce((acc, item) => acc + this.safeParseFloat(item.PNL), 0);
  }

  get marketSubtotal() {
    return this.backSubtotal + this.laySubtotal;
  }

  get totalCommission() {
    return this.data.reduce(
      (acc, item) => acc + this.safeParseFloat(item.COMMISSION),
      0,
    );
  }

  get netMarketTotal() {
    return this.marketSubtotal - this.totalCommission;
  }

  safeParseFloat(value: any) {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  }
}

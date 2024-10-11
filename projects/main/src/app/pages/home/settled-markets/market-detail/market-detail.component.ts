import { Component, Input, OnInit } from '@angular/core';
import { MaterialModule } from '../../../../material.module';
import { CommonModule } from '@angular/common';
import { MarketDetail } from '../../settled-markets/settled-markets.component';


@Component({
    selector: 'market-detail',
    standalone: true,
    imports:[ MaterialModule, CommonModule],
    templateUrl: './market-detail.component.html',
  })
export class MarketDetailComponent {

    @Input() data: MarketDetail[];

    displayedColumns: string[] = ['username', 'selection_name', 'side', 'size', 'stake', 'price', 'price_matched', 'result', 'pnl', 'bet_id'];

    exportTable() {

    }

    formatNumber(value:number) {
      return Number(value).toFixed(2);
    }

}

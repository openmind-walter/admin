import { Component, Input, OnInit } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { CommonModule } from '@angular/common';
import { MarketDetail } from '../starter.component';

@Component({
    selector: 'market-detail',
    standalone: true,
    imports:[ MaterialModule, CommonModule],
    templateUrl: './market-detail.component.html',
  })
export class MarketDetailComponent {

    @Input() data: MarketDetail[];  

    displayedColumns: string[] = ['user_name', 'selection_name', 'side', 'size', 'stake', 'price_matched', 'result', 'profit'];

    exportTable() {
      
    }

    formatNumber(value:number) {
      return Number(value).toFixed(2);
    }

}
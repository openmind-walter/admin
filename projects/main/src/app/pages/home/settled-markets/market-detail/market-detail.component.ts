import { Component, Input, OnInit } from '@angular/core';
import { MaterialModule } from '../../../../material.module';
import { CommonModule } from '@angular/common';
import { MarketDetail } from '../settled-markets.component';
import {ApiService} from "../../../../../../../shared/src/lib/services/api.service";
import {Router} from "@angular/router";


@Component({
    selector: 'market-detail',
    standalone: true,
    imports:[ MaterialModule, CommonModule],
    templateUrl: './market-detail.component.html',
  })
export class MarketDetailComponent implements OnInit{

    @Input() data: MarketDetail[];

    displayedColumns: string[] = ['username', 'selection_name','bet_id', 'average_odds', 'stake', 'side', 'pnl', 'total_risk', 'total_pnl'];
    uData: any;

  constructor(
    private apiService: ApiService,
  ) {}
    ngOnInit() {
      let user = this.apiService.getUserData();
      this.uData = user;

      if (user.ROLE == 'master' || user.ROLE == 'super_master' || user.ROLE == 'admin' || user.ROLE == 'super_admin') {
        this.displayedColumns.push('master_risk')
      }
      if (user.ROLE == 'super_master' || user.ROLE == 'admin' || user.ROLE == 'super_admin') {
        this.displayedColumns.push('super_master_risk');
      }

      if (user.ROLE == 'admin' || user.ROLE == 'super_admin') {
        this.displayedColumns.push('admin_risk');
      }

      if (user.ROLE == 'super_admin') {
        this.displayedColumns.push('super_admin_risk');
      }
    }
  get backSubtotal() {
    return this.data
      .filter((item) => item.SIDE === "BACK" || item.SIDE === "UNDER")
      .reduce((acc, item) => acc + this.safeParseFloat(item.PNL), 0);
  }

  get laySubtotal() {
    return this.data
      .filter((item) => item.SIDE === "LAY" || item.SIDE === "OVER")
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

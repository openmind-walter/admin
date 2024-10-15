import { AfterViewInit, Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { merge, Observable, of as observableOf } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { ApiResponse, ApiService } from '../../../../../../../shared/src/lib/services/api.service';
import { Router } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButton } from '@angular/material/button';
import { CommonModule, DecimalPipe } from "@angular/common";

@Component({
  selector: 'bet-infos',
  standalone: true,
  imports: [
    MatCardModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatPaginator,
    MatSortModule,
    MatTableModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButton,
    DecimalPipe,
    CommonModule
  ],
  providers: [ApiService],
  templateUrl: './bet-infos.component.html',
})
export class BetInfosComponent implements AfterViewInit, OnChanges {
  @Input() searchParam: any;
  requestEP = 'get_bet_info';
  dataSource1: BetInfos[] = [];
  dataSource2: BetInfos[] = [];
  dataSource3: BetInfos[] = [];
  dataSource4: BetInfos[] = [];
  displayedColumns1: string[] = ['bet_id', 'wallet_id', 'profit', 'commission', 'pl', 'status'];
  displayedColumns2: string[] = ['bet_id', 'wallet_id', 'risk', 'commission', 'risk_paid', 'total_earnings'];
  displayedColumns3: string[] = ['bet_id', 'wallet_id', 'commission'];
  displayedColumns4: string[] = ['bet_id', 'wallet_id', 'risk'];
  isSearchResult = false;
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 10;
  isLoadingResults = false;
  isRateLimitReached = false;

  @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  @ViewChild(MatSort) sort: MatSort = Object.create(null);

  constructor(
    private apiService: ApiService,
    private router: Router,
  ) { }

  ngOnInit(): void { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['searchParam']) {
      if (changes['searchParam'].currentValue.length == 0) {
        this.isSearchResult = false;
      } else {
        this.search();
      }
    }
  }

  ngAfterViewInit(): void {
    console.log('INIT');
  }

  async search() {
    const betId = this.searchParam; 
    const searchUrl = `${this.requestEP}?BET_ID=${betId}`;
    let resp = this.apiService.send2ServerRelative(searchUrl, true);
    resp.subscribe((data) => {
      console.log(data);
      if (data.status == 'ok') {
        this.processApiResponse(data.result);
      }
    });
  }

  processApiResponse(betData: any) {
    const filteredDataForDataSource1 = betData.filter((item: any) => 
      item.TYPE === 'bet' || item.TYPE === 'voided' || item.TYPE === 'cancelled' || item.TYPE === 'lapsed'
    );

    this.dataSource1 = filteredDataForDataSource1.map((item: any) => {
      const profit = parseFloat(item.AMOUNT);
      const commission = item.TYPE === 'commission' ? parseFloat(item.AMOUNT) : 0;
      const risk = item.TYPE === 'risk' ? parseFloat(item.AMOUNT) : 0;

      const status = item.TYPE === 'voided' ? 'voided' : 
                     item.TYPE === 'cancelled' ? 'cancelled' : 
                     item.TYPE === 'lapsed' ? 'lapsed' : 
                     'pending';

      const netProfit = profit + commission;
      const totalEarnings = commission - risk;
      const riskPaid = parseFloat(item.AMOUNT) < 0 ? parseFloat(item.AMOUNT) : 0;

      return {
          BET_ID: item.BET_ID,
          WALLET_ID: item.WALLET_ID,
          PROFIT: profit,
          COMMISSION: commission,
          RISK: risk,
          PL: netProfit,
          STATUS: status,
          BET_TYPE: item.TYPE,
          TOTAL_EARNINGS: totalEarnings,
          RISK_PAID: riskPaid
      };
    }).slice(0, 1);

    this.dataSource2 = betData.filter((item: any) => {
      return (item.TYPE === 'commission' || item.TYPE === 'risk' || item.TYPE === 'settled') && parseFloat(item.AMOUNT) < 0;
    }).map((item: any) => {
      const commission = item.TYPE === 'commission' ? parseFloat(item.AMOUNT) : 0;
      const risk = item.TYPE === 'risk' ? parseFloat(item.AMOUNT) : 0;
      const profit = item.TYPE === 'settled' ? parseFloat(item.AMOUNT) : 0;
      const riskPaid = item.AMOUNT < 0 ? parseFloat(item.AMOUNT) : 0;
      const totalEarnings = riskPaid === 0 ? (risk + commission) : (riskPaid + commission);

      return {
        BET_ID: item.BET_ID,
        WALLET_ID: item.WALLET_ID,
        COMMISSION: commission,
        RISK: risk,
        PROFIT: profit,
        RISK_PAID: riskPaid,
        TOTAL_EARNINGS: totalEarnings,
      };
    });

    this.dataSource3 = betData
      .filter((item: any) => item.TYPE === 'commission' && parseFloat(item.AMOUNT) >= 0)
      .map((item: any) => ({
        BET_ID: item.BET_ID,
        WALLET_ID: item.WALLET_ID,
        COMMISSION: parseFloat(item.AMOUNT),
      }));

    this.dataSource4 = betData
      .filter((item: any) => item.TYPE === 'risk' && parseFloat(item.AMOUNT) >= 0)
      .map((item: any) => ({
        BET_ID: item.BET_ID,
        WALLET_ID: item.WALLET_ID,
        RISK: parseFloat(item.AMOUNT),
      }));

    this.resultsLength = filteredDataForDataSource1.length;
    this.isSearchResult = true;
  }
}

export interface BetInfos {
  BET_ID: number,
  WALLET_ID: number,
  RISK: number,
  RISK_PAID: number,
  TOTAL_EARNINGS: number,
  PROFIT: number,
  COMMISSION: number,
  PL: any, 
  STATUS: any,
  BET_TYPE: any
}

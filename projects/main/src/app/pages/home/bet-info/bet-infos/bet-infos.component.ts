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
export class BetInfosComponent implements OnChanges {
  @Input() searchParam: any;
  requestEP = 'get_bet_risk_info';
  dataSource1: BetInfos[] = [];
  dataSource2: BetInfos[] = [];
  dataSource3: BetInfos[] = [];
  dataSource4: BetInfos[] = [];
  displayedColumns1: string[] = ['bet_id', 'wallet_id','currency_code','name','role_name', 'stake', 'price', 'profit', 'commission', 'pl', 'status'];
  displayedColumns2: string[] = ['wallet_id','currency_code','name', 'role_name', 'risk', 'commission', 'risk_paid', 'total_earnings'];
  isSearchResult = false;
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 10;
  isLoadingResults = false;
  isRateLimitReached = false;

  // @ViewChild(MatPaginator) paginator: MatPaginator = Object.create(null);
  // @ViewChild(MatSort) sort: MatSort = Object.create(null);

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

  async search() {
    const betId = this.searchParam;
    const searchUrl = `${this.requestEP}?BET_ID=${betId}`;
    let resp = this.apiService.send2ServerRelative(searchUrl, true);
    resp.subscribe((data) => {
      // console.log(data);
      if (data.status == 'ok') {
        this.processApiResponse(data.result);
      }
    });
  }



  get_item(betData:any, bet_type:any) {
    return betData.filter((item: any) =>
      item.TYPE === bet_type
    );
  }
  get_items(betData:any, bet_types:any) {
    return betData.filter((item: any) =>
      bet_types.includes(item.TYPE)
    );
  }
  get_wallet_item(betData:any, bet_type:any, wallet_id:any ) {
    return betData.filter((item: any) =>
      item.TYPE === bet_type && item.WALLET_ID == wallet_id
    );
  }



  stake_profit:any = 'Profit' ;

  processApiResponse(betData: any) {
    const wallet_id = 12;
    this.dataSource1 = this.get_item(betData, 'bet').map((item: any) => {
      var stake = +item.AMOUNT;
      var profit = +item.AMOUNT;
      var status = 'pending' ;
      this.stake_profit = 'Profit' ;
      var netProfit:any = 0 ;
      var commission:any = 0

      const status_item = this.get_items(betData, ['voided', 'cancelled', 'lapsed'])
      if (status_item.length === 1) {
        status = status_item[0].TYPE;
        netProfit = 0 ;
        commission = 0 ;
      }
      else {
        const settled_item:any = this.get_item(betData, 'settled');
        if (settled_item.length === 1) {
          status = settled_item[0].TYPE;  // Set status to the TYPE value when only one item is found
          profit = +settled_item[0].AMOUNT ;
        }
        else {
          this.stake_profit = 'Potential Profit' ;
          profit = +parseFloat("" +(item.PRICE - 1)*(+item.STAKE)).toFixed(2) ;
        }
        const commission_item = this.get_item(betData, 'commission');
        for (var i = 0 ; i < commission_item.length ; i++ ) {
          if ( commission_item[i].AMOUNT < 0 ) {
            commission = +commission_item[i].AMOUNT ;

          }
          netProfit = profit + commission ;
        }
      }
      const commission_item = betData.filter((item: any) =>
        item.TYPE === 'commission' && item.WALLET_ID === wallet_id
      );
      if ( commission_item.LoginComponent) {
        commission = commission_item[0].AMOUNT ;
      }
      return {
        BET_ID: item.BET_ID,
        WALLET_ID: item.WALLET_ID,
        PROFIT: profit,
        COMMISSION: commission,
        RISK: 0,
        PL: netProfit,
        STATUS: status,
        TYPE: item.TYPE,
        TOTAL_EARNINGS: netProfit,
        STAKE: item.STAKE,
        PRICE: item.PRICE,
        RISK_PAID: 0,
        CURRENCY_CODE: item.CURRENCY_CODE,
        NAME: item.NAME,
        ROLE_NAME: item.ROLE_NAME,
        PERCENT: item.PERCENT,
    };
  });

  // this.dataSource2 = betData.filter((item: any) => {
  //   return (item.TYPE === 'commission' || item.TYPE === 'risk' || item.TYPE === 'settled') && parseFloat(item.AMOUNT) < 0;
  // }).map((item: any) => {
  //   const commission = item.TYPE === 'commission' ? parseFloat(item.AMOUNT) : 0;
  //   const risk = item.TYPE === 'risk' ? parseFloat(item.AMOUNT) : 0;
  //   const profit = item.TYPE === 'settled' ? parseFloat(item.AMOUNT) : 0;
  //   const riskPaid = item.AMOUNT < 0 ? parseFloat(item.AMOUNT) : 0;
  //   const totalEarnings = riskPaid === 0 ? (risk + commission) : (riskPaid + commission);

  //   return {
  //     BET_ID: item.BET_ID,
  //     WALLET_ID: item.WALLET_ID,
  //     COMMISSION: commission,
  //     RISK: risk,
  //     PROFIT: profit,
  //     RISK_PAID: riskPaid,
  //     TOTAL_EARNINGS: totalEarnings,
  //   };
  // });



  // Consolidate data
const consolidated = betData.reduce((acc:any, item:any) => {
  const walletId = item.WALLET_ID;
  const amount = +item.AMOUNT;

  // Initialize if wallet_id is not present in the accumulator
  if (!acc[walletId]) {
    acc[walletId] = { WALLET_ID: walletId, RISK: 0, RISK_PAID: 0, COMMISSION: 0 };
  }

  // Process risk and risk_paid
  if (item.TYPE === 'risk') {
    if (amount > 0) {
      acc[walletId].RISK += +amount;
    } else {
      acc[walletId].RISK_PAID = +amount;
    }
  }
  if (item.TYPE === 'commission') {
      acc[walletId].COMMISSION += +amount;
  }

  acc[walletId].CURRENCY_CODE = item.CURRENCY_CODE;
  acc[walletId].ROLE_NAME = item.ROLE_NAME;
  acc[walletId].NAME = item.NAME;
  acc[walletId].PERCENT = item.PERCENT;
  acc[walletId].TYPE = item.TYPE;

  acc[walletId].TOTAL_EARNINGS = acc[walletId].RISK_PAID < 0 ? parseFloat(acc[walletId].RISK_PAID + acc[walletId].COMMISSION).toFixed(2) : parseFloat(acc[walletId].RISK + acc[walletId].COMMISSION).toFixed(2) ;
  return acc;
}, {});

this.dataSource2 = Object.values(consolidated).filter((item:any) => {
  return !(item.RISK === '0' && item.RISK_PAID === '0' && item.COMMISSION === '0');
}) as BetInfos[];

  this.resultsLength = this.dataSource1.length;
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
  TYPE: any,
  NAME: string,
  ROLE_NAME: string,
  PERCENT: number,
  CURRENCY_CODE: string,
}

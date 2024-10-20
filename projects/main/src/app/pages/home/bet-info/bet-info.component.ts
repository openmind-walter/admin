import { ChangeDetectionStrategy, Component, viewChild, OnInit, ChangeDetectorRef } from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatNativeDateModule, provideNativeDateAdapter} from '@angular/material/core';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatAccordion, MatExpansionModule} from '@angular/material/expansion';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { FormControl } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';

import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatButton } from '@angular/material/button';
import { CommonModule, DecimalPipe } from "@angular/common";
import { ApiResponse, ApiService } from '../../../../../../shared/src/lib/services/api.service';
import { Router } from '@angular/router';
import moment from 'moment';

// @Component({
//   selector: 'bet-infos',
//   standalone: true,
//   imports: [
//     MatCardModule,
//     MatProgressSpinnerModule,
//     MatCheckboxModule,
//     MatTableModule,
//     MatFormFieldModule,
//     ReactiveFormsModule,
//     MatInputModule,
//     MatButton,
//     DecimalPipe,
//     CommonModule
//   ],
//   providers: [ApiService],
//   templateUrl: './bet-infos.component.html',
// })

@Component({
  selector: 'bet-info',
  standalone: true,
  providers: [ApiService],
  imports: [
    MatButtonModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    MatNativeDateModule,
    MatCardModule,
    MatButton,
    MatTableModule,
    ReactiveFormsModule,
    DecimalPipe,
    CommonModule,
    MatDatepickerModule
],
  templateUrl: './bet-info.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BetInfoComponent implements OnInit{
  // accordion = viewChild.required(MatAccordion);
  searchParam = new FormControl('');
  requestEP = 'get_bet_risk_info';
  requestBetByDateUrl = 'get_bets'
  dataSource1: BetInfos[] = [];
  dataSource2: BetInfos[] = [];
  dataSource3: BetInfos[] = [];
  dataSource4: BetInfos[] = [];
  displayedColumns1: string[] = ['bet_id', 'name','role_name', 'stake', 'price', 'profit', 'commission', 'pl', 'status'];
  displayedColumns2: string[] = ['name', 'role_name', 'c',  'commission', 'r', 'risk_paid', 'ex_rate', 'total_earnings'];
  dataSource5: MatTableDataSource<RecentBets> = new MatTableDataSource();
  displayedColumns3: string[] = ['id',  'size', 'price', 'price_matched', 'bf_size'];
  selectedRowIndex: number | null = null;
  dateControl = new FormControl<Date | null>(null);
  selectedDate = new FormControl();
  isSearchResult = false;
  maxLength = 100;
  resultsLength = 0;
  itemsPerPage = 10;
  isLoadingResults = false;
  isRateLimitReached = false;
  requestRecentBets='get_recent_bets';

  constructor(
    private cdr: ChangeDetectorRef,
    private apiService: ApiService,
    private router: Router,
  ) { }
  ngOnInit(): void {
    this.getRecentBets();
  }
  
  onFetch() {
    const searchValue = this.searchParam.value;
    console.log('Search value:', searchValue);
    // Add your logic here to handle the search or fetch action
    if (searchValue) {
      this.search();
    }
  }

  async search() {
    const betId = this.searchParam.value;
    const searchUrl = `${this.requestEP}?BET_ID=${betId}`;
    let resp = this.apiService.send2ServerRelative(searchUrl, true);
    resp.subscribe((data:any) => {
      // console.log(data);
      if (data.status == 'ok') {
        this.processApiResponse(data.result);
        this.cdr.detectChanges();
      }
    });
  }

  async getRecentBets() {
    const searchUrl = `${this.requestRecentBets}`;
    let resp = this.apiService.send2ServerRelative(searchUrl, true);
  
    resp.subscribe((data: any) => {
      // Assuming data.result or data.recentBets contains the actual array of bets
      if (data.status === 'ok' && data.result) {
        // Update the MatTableDataSource with the array of bets
        this.dataSource5.data = data.result; // Adjust to the actual property
      } else {
        console.error('Failed to fetch bets or no data available');
      }
    }, error => {
      console.error('Error fetching bets:', error);
    });
  }
  onDateChange(): void {
    const selectedDate = this.dateControl.value;
    const formattedDate = moment(selectedDate).format('YYYY-MMM-DD');
    console.log('Formatted Date:', formattedDate);
    const betRequestByDate={
      FROM_DATE:formattedDate
    }
    
    let resp = this.apiService.send2ServerRelative(this.requestBetByDateUrl, true,betRequestByDate);
    resp.subscribe((data: any) => {
      // Assuming data.result or data.recentBets contains the actual array of bets
      if (data.status === 'ok' && data.result) {
        // Update the MatTableDataSource with the array of bets
        this.dataSource5.data = data.result; // Adjust to the actual property
      } else {
        console.error('Failed to fetch bets or no data available');
      }
    }, error => {
      console.error('Error fetching bets:', error);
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
  wallet_id = "" ;
  currency_code = "UNSET";

  processApiResponse(betData: any) {
    var BET_STATUS = "unknown" ;
    this.dataSource1 = this.get_item(betData, 'bet').map((item: any) => {
      var stake = -item.AMOUNT;
      var profit = +item.AMOUNT;
      this.wallet_id = item.WALLET_ID;
      this.currency_code = item.CURRENCY_CODE;
      var was_settled = item.SETTLED_ON && item.SETTLED_ON.length > 2;
      profit = -stake ;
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
          if ( was_settled ) {
            status = "settled"

            // profit = -(+item.STAKE_VALUE) ;
          }
          else {
          this.stake_profit = 'Potential Profit' ;
          profit = +parseFloat("" +(item.PRICE - 1)*(+item.STAKE)).toFixed(2) ;
          }
        }
        const commission_item = this.get_item(betData, 'commission');
        for (var i = 0 ; i < commission_item.length ; i++ ) {
          if ( commission_item[i].AMOUNT < 0 ) {
            commission = +commission_item[i].AMOUNT ;

          }
          netProfit = parseFloat(profit + commission).toFixed(2) ;
        }
      }
      const commission_item = betData.filter((item: any) =>
        item.TYPE === 'commission' && item.WALLET_ID === this.wallet_id
      );
      if ( commission_item.LoginComponent) {
        commission = commission_item[0].AMOUNT ;
      }
      BET_STATUS = status ;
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
        STAKE: stake,
        PRICE: item.PRICE,
        RISK_PAID: 0,
        CURRENCY_CODE: item.CURRENCY_CODE,
        NAME: item.NAME,
        ROLE_NAME: item.ROLE_NAME,
        PERCENT: item.PERCENT,
    };
  });

  // Consolidate data
const consolidated = betData.reduce((acc:any, item:any) => {
  const walletId = item.WALLET_ID;
  const amount = +item.AMOUNT;

  // Initialize if wallet_id is not present in the accumulator
  if (!acc[walletId]) {
    acc[walletId] = { WALLET_ID: walletId, RISK: 0, RISK_PAID: 0, COMMISSION: 0, EX_RATE: 1 };
  }

  // Process risk and risk_paid
  if (item.TYPE === 'risk') {
    acc[walletId].RISK_PERCENT = item.RISK_PERCENT;
    if ( BET_STATUS === "pending") {
      console.log(+item.STAKE,+item.RISK_PERCENT)
      acc[walletId].RISK = +item.STAKE * +item.RISK_PERCENT/100 ;
    }
    else 
    {
      // if (amount > 0) {
      //   acc[walletId].RISK += +amount;
      // } else {
        acc[walletId].RISK_PAID = +amount;
      // }
    }
    acc[walletId].EX_RATE = item.RISK_EX_RATE;
  }
  if (item.TYPE === 'commission') {
      acc[walletId].COMMISSION += +amount;
      acc[walletId].COMMISSION_PERCENT = item.COMMISSION_PERCENT;
      acc[walletId].EX_RATE = item.COMMISSION_EX_RATE;
    }

  acc[walletId].CURRENCY_CODE = item.CURRENCY_CODE;
  acc[walletId].ROLE_NAME = item.ROLE_NAME;
  acc[walletId].NAME = item.NAME;
  acc[walletId].PERCENT = item.PERCENT;
  acc[walletId].TYPE = item.TYPE;

  // acc[walletId].TOTAL_EARNINGS = acc[walletId].RISK_PAID < 0 ? parseFloat(acc[walletId].RISK_PAID + acc[walletId].COMMISSION).toFixed(2) : parseFloat(acc[walletId].RISK + acc[walletId].COMMISSION).toFixed(2) ;
  acc[walletId].TOTAL_EARNINGS = parseFloat(acc[walletId].RISK_PAID + acc[walletId].COMMISSION).toFixed(2) ;
  if (acc[walletId].EX_RATE == 0 ) {
    acc[walletId].EX_RATE = 1.0;
  } 
  acc[walletId].FINAL_AMOUNT = parseFloat("" + (acc[walletId].TOTAL_EARNINGS  * acc[walletId].EX_RATE)).toFixed(2) ;
  
  return acc;
}, {});

this.dataSource2 = Object.values(consolidated).filter((item:any) => {
  return !(item.RISK === '0' && item.RISK_PAID === '0' && item.COMMISSION === '0');
}) as BetInfos[];

console.log(this.dataSource2);

  this.resultsLength = this.dataSource1.length;
  this.isSearchResult = true;

  }
    // Handle row click and pass the bet ID to the API
  onRowClick(row: any,index: number): void {
    const betId = row.ID;
    this.selectedRowIndex =index;
    this.cdr.detectChanges(); 
    this.fetchBetDetails(betId);
  }

  // Fetch details of the clicked bet
  fetchBetDetails(betId: string): void {
    const searchUrl = `${this.requestEP}?BET_ID=${betId}`;
    let resp = this.apiService.send2ServerRelative(searchUrl, true);
    resp.subscribe((data:any) => {

      if (data.status == 'ok') {
        this.processApiResponse(data.result);
        this.cdr.detectChanges();
      }
    });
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
  RISK_PERECENT: number,
  COMMISSION_PERCENT: number,
  EX_RATE: number,
  PL: any,
  STATUS: any,
  TYPE: any,
  NAME: string,
  ROLE_NAME: string,
  PERCENT: number,
  CURRENCY_CODE: string,
  FINAL_AMOUNT: number
}

export interface RecentBets{
  ID: number,
  BF_SIZE:number,
  PRICE:number,
  PRICE_MATCHED: number,
  SIZE:number
}





